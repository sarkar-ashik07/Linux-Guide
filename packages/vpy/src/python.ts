/**
 * The Python half of this package.
 *
 * Kept as source strings rather than files so the package has no runtime asset
 * to locate. It is loaded once into the interpreter's own namespace during
 * `initPython`, and every name in it is prefixed `_vpy_` so nothing a learner
 * types can collide with it. Learner code never runs in this namespace anyway —
 * each session gets a dict of its own — but a lesson that pokes at `globals()`
 * should still find it uncluttered.
 *
 * Two rules for editing this file:
 *
 * 1. **Never route it through a shell heredoc.** A literal backslash-n written
 *    that way becomes a real newline and the source stops parsing. That is a
 *    documented trap in CLAUDE.md, and it cost an hour during the spike that
 *    produced this package.
 * 2. **Report what Python said, do not improve it.** The course teaches reading
 *    real tracebacks from Chapter 1 lesson 2. Anything reformatted here is
 *    something a learner has to unlearn the first time they run Python at home.
 */

/**
 * Loaded once, at start-up.
 *
 * Defines the three entry points the TypeScript side calls: `_vpy_run`,
 * `_vpy_trace` and `_vpy_snapshot`.
 */
export const HARNESS = `
import ast as _vpy_ast
import inspect as _vpy_inspect
import json as _vpy_json
import sys as _vpy_sys
import traceback as _vpy_traceback

_VPY_FILENAME = "<lesson>"


class _VpyTraceLimit(BaseException):
    """Raised from inside the tracer to stop a snippet that traces too long.

    Inherits BaseException rather than Exception so that a snippet with a bare
    'except Exception' around it cannot swallow the stop signal.
    """


def _vpy_encode(value, depth=0):
    """One Python value, as something JSON can carry.

    Anything JSON handles natively arrives as itself, so an objective can
    compare against a number and mean it. Everything else arrives as a dict
    carrying repr() and the class name, rather than being dropped.

    The one ambiguity is a learner dict whose keys happen to be exactly
    'repr' and 'pyType'. It would read back as an opaque value. That is
    accepted rather than worked around, because guarding it would mean a
    marker key in the public type that every objective author then has to
    look at.
    """
    if value is None or isinstance(value, (bool, int, str)):
        return value
    if isinstance(value, float):
        # NaN and the infinities have no JSON spelling. Passing them through
        # would emit bare NaN, which is not valid JSON and fails to parse.
        if value != value or value in (float("inf"), float("-inf")):
            return {"repr": repr(value), "pyType": "float"}
        return value
    if depth >= 6:
        return {"repr": repr(value), "pyType": type(value).__name__}
    if isinstance(value, (list, tuple)):
        return [_vpy_encode(item, depth + 1) for item in value]
    if isinstance(value, dict):
        if all(isinstance(key, str) for key in value):
            return {key: _vpy_encode(item, depth + 1) for key, item in value.items()}
        return {"repr": repr(value), "pyType": "dict"}
    return {"repr": repr(value), "pyType": type(value).__name__}


def _vpy_snapshot(namespace):
    """Every name a learner defined, encoded for the JavaScript side.

    Skips dunders and anything imported as a module. A lesson that imports
    json does not want the whole module arriving as a variable.
    """
    out = {}
    for key, value in namespace.items():
        if key.startswith("__"):
            continue
        if isinstance(value, type(_vpy_json)):
            continue
        try:
            out[key] = _vpy_encode(value)
        except BaseException:
            out[key] = {"repr": "<could not read>", "pyType": type(value).__name__}
    return _vpy_json.dumps(out)


def _vpy_describe(exc):
    """One exception, taken apart, with the traceback a learner would see.

    Frames from this harness are dropped, so the traceback starts at the
    learner's own first line. What is left is byte-for-byte what Python
    prints when the same code is run from a file.
    """
    tb = exc.__traceback__
    while tb is not None and tb.tb_frame.f_code.co_filename != _VPY_FILENAME:
        tb = tb.tb_next

    line = None
    if isinstance(exc, SyntaxError):
        line = exc.lineno
    else:
        walk = tb
        while walk is not None:
            if walk.tb_frame.f_code.co_filename == _VPY_FILENAME:
                line = walk.tb_lineno
            walk = walk.tb_next

    text = "".join(_vpy_traceback.format_exception(type(exc), exc, tb))
    return {
        "type": type(exc).__name__,
        "message": str(exc),
        "traceback": text,
        "line": line,
    }


def _vpy_flush():
    """Empties the output buffers before a run is reported.

    Without this, anything a run wrote without ending a line stayed in
    CPython's buffer and surfaced in the *next* run's output. input() writes
    its prompt with no newline after it, so 'x = input("Q: ")' on its own
    reported nothing at all, and the next snippet to print anything started
    with a stray 'Q: '. Both are the sandbox lying about what a program did.

    Nothing here may raise. A snippet is allowed to replace sys.stdout with
    something broken, and that is the learner's business, not a crash in the
    harness.
    """
    for stream in (_vpy_sys.stdout, _vpy_sys.stderr):
        try:
            stream.flush()
        except BaseException:
            pass


def _vpy_finish(result, exc):
    """Files one exception under the right heading.

    KeyboardInterrupt is recorded apart from other failures: it means the
    learner or the runner stopped the program, which is not a mistake.
    SystemExit is not a failure either — sys.exit() at the end of a project
    entry point is how a program is supposed to end.
    """
    if isinstance(exc, KeyboardInterrupt):
        result["interrupted"] = True
    elif isinstance(exc, SystemExit):
        pass
    else:
        result["error"] = _vpy_describe(exc)
    return _vpy_json.dumps(result)


def _vpy_run(code, namespace):
    """Runs one submission and reports what happened.

    Never raises for anything the learner did. A failing snippet is an
    ordinary result carrying a described error, because being wrong is a
    normal outcome in this course rather than an exception in this package.

    **Synchronous unless the code needs otherwise.** Chapter 18 writes 'await'
    at the top level of a lesson, with no function around it, and that snippet
    has to be driven by the event loop. Every other snippet in the course must
    not be: a coroutine is resumed from inside Pyodide's loop, and a
    KeyboardInterrupt raised there lands in the loop's own frame instead of the
    handler below. That leaks a stopped program as an unhandled rejection and
    leaves the session wedged.

    So the compiled code is asked whether it is a coroutine, and only those
    take the asynchronous path. Returning either a string or an awaitable is
    the price, and the TypeScript side handles both in one line.
    """
    result = {"error": None, "interrupted": False}
    try:
        compiled = compile(
            code, _VPY_FILENAME, "exec", flags=_vpy_ast.PyCF_ALLOW_TOP_LEVEL_AWAIT
        )
    except BaseException as exc:
        return _vpy_finish(result, exc)

    if compiled.co_flags & _vpy_inspect.CO_COROUTINE:
        return _vpy_run_async(compiled, namespace)

    try:
        eval(compiled, namespace)
    except BaseException as exc:
        return _vpy_finish(result, exc)
    finally:
        _vpy_flush()
    return _vpy_json.dumps(result)


async def _vpy_run_async(compiled, namespace):
    """The Chapter 18 path: a snippet with await at the top level."""
    result = {"error": None, "interrupted": False}
    try:
        pending = eval(compiled, namespace)
        if pending is not None and _vpy_inspect.isawaitable(pending):
            await pending
    except BaseException as exc:
        return _vpy_finish(result, exc)
    finally:
        _vpy_flush()
    return _vpy_json.dumps(result)


def _vpy_trace(code, limit):
    """Runs a snippet under a line tracer and reports the rows.

    The state on a row is what the variables held **before** that line ran.
    That is what sys.settrace reports and what a debugger shows. Shifting it
    here to read as 'after' would make the common case prettier and the
    last row of every loop wrong.

    Only the learner's own frames are traced. Stepping into print would
    produce hundreds of rows about the standard library.
    """
    rows = []
    state = {"overflow": False}
    namespace = {}

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != _VPY_FILENAME:
            return None
        if event != "line":
            return tracer
        if len(rows) >= limit:
            state["overflow"] = True
            raise _VpyTraceLimit()
        snap = {}
        for key, value in frame.f_locals.items():
            if key.startswith("__"):
                continue
            try:
                snap[key] = repr(value)
            except BaseException:
                snap[key] = "<could not read>"
        rows.append({"line": frame.f_lineno, "state": snap})
        return tracer

    error = None
    try:
        compiled = compile(code, _VPY_FILENAME, "exec")
    except BaseException as exc:
        return _vpy_json.dumps({"rows": [], "overflow": False, "error": _vpy_describe(exc)})

    _vpy_sys.settrace(tracer)
    try:
        exec(compiled, namespace)
    except _VpyTraceLimit:
        pass
    except BaseException as exc:
        error = _vpy_describe(exc)
    finally:
        _vpy_sys.settrace(None)
        _vpy_flush()

    return _vpy_json.dumps({"rows": rows, "overflow": state["overflow"], "error": error})
`;

/**
 * Puts a session in a directory of its own.
 *
 * Called once per session. Chapter 9 and every project write files, and one
 * lesson's `notes.txt` must not be visible to the next.
 */
export function enterDirectory(path: string): string {
  const quoted = JSON.stringify(path);
  return [
    'import os as _vpy_os, sys as _vpy_sys',
    `_vpy_os.makedirs(${quoted}, exist_ok=True)`,
    `_vpy_os.chdir(${quoted})`,
    // Chapter 11 writes a module and imports it from the working directory.
    // Python only searches the script's directory, which a REPL does not have.
    `_vpy_sys.path.insert(0, ${quoted}) if ${quoted} not in _vpy_sys.path else None`,
  ].join('\n');
}
