/**
 * Loading CPython, and running code against it.
 *
 * Everything here is one interpreter shared by every session. Pyodide loads a
 * single CPython and there is no cheap way to have two, so isolation between
 * sessions is a namespace and a directory rather than a whole process. Section
 * "What a session does not isolate" below says exactly where that stops, and it
 * is documented rather than hidden because a lesson author needs to know.
 *
 * Unlike `vsql`, `run` is asynchronous. It has to be: a learner's snippet can
 * loop forever and must be interruptible, and Chapter 18 writes `await` at the
 * top level. `Objective.check` in the curriculum stays synchronous — it is
 * handed a finished `RunResult`, never a promise.
 */

import type { PyodideInterface, loadPyodide as LoadPyodide } from 'pyodide';
import { HARNESS, enterDirectory } from './python';
import {
  TRACE_ROW_LIMIT,
  type PyError,
  type PyValue,
  type PythonInitOptions,
  type RunResult,
  type SandboxFileSystem,
  type SessionOptions,
  type TraceRow,
} from './types';

/**
 * `TextDecoder` is a global in every browser and every supported Node, and in
 * neither of the TypeScript libraries this package compiles against: it is
 * declared in `DOM` and in `@types/node`, and pulling in either would hand
 * this file a whole environment it has no business seeing. The one method
 * used is declared here instead.
 */
interface TextDecoderLike {
  decode(input: Uint8Array, options?: { stream?: boolean }): string;
}

declare const TextDecoder: new () => TextDecoderLike;

/** The loaded interpreter, or null before `initPython` has resolved. */
let python: PyodideInterface | null = null;

/** The in-flight load, so overlapping callers share one download. */
let loading: Promise<void> | null = null;

/** Where the running submission's output is collected. */
const captured = { stdout: '', stderr: '' };

/** Lines `input()` will read, oldest first. Refilled per run. */
let stdinQueue: string[] = [];

/**
 * The one-byte channel that stops a running program.
 *
 * A `SharedArrayBuffer` when the host allows one, so another thread can write
 * to it while Python is mid-loop. Falls back to an ordinary `Uint8Array`, which
 * still works for a stop requested between runs but cannot interrupt one that
 * is already going. `interrupt()` says so rather than failing quietly.
 */
let interruptBuffer: Uint8Array | null = null;
let interruptIsShared = false;

/** Sessions handed out so far, for the directory each one gets. */
let sessionCount = 0;

const NOT_READY =
  'vpy is not ready. Call `await initPython()` once at start-up, then create sessions. ' +
  'Loading CPython is the only step that has to be awaited before a session exists.';

const CLOSED = 'This session is closed. Create another with createLabSession().';

/**
 * Loads CPython and installs the harness. Idempotent, and safe to call
 * repeatedly: every call after the first returns the same promise and does no
 * work.
 *
 * Options are read on the first call only. A second call cannot relocate an
 * interpreter that is already in memory, and pretending otherwise would hide
 * the ordering bug rather than fix it.
 */
export function initPython(options: PythonInitOptions = {}): Promise<void> {
  loading ??= load(options);
  return loading;
}

/** Whether `createLabSession` can be called yet. */
export function isPythonReady(): boolean {
  return python !== null;
}

/**
 * Finds Pyodide's loader, without letting a bundler inline it.
 *
 * Pyodide ships one entry point for Node and the browser, and the Node half
 * imports `node:child_process`. Webpack cannot resolve a `node:` scheme for a
 * browser bundle and fails at **compile** time, so no runtime guard can save a
 * static import — the bundler never gets that far. Aliasing the scheme away
 * does not help either, because the error is raised before resolution.
 *
 * So neither branch is statically analysable:
 *
 * - **Node** imports the package as usual, behind `webpackIgnore` so a bundler
 *   leaves the specifier alone.
 * - **The browser** imports the copy this app serves, by URL. That is a
 *   stronger guarantee than bundling would give: the browser runs exactly the
 *   build in `public/pyodide`, which `copy-pyodide.mjs` took from the lockfile
 *   version that CI tested every committed traceback against.
 */
async function resolveLoader(indexURL: string | undefined): Promise<typeof LoadPyodide> {
  // Reached through `globalThis` because this package compiles without the DOM
  // library — it has no business knowing what a browser is beyond this line.
  const inBrowser = typeof (globalThis as { window?: unknown }).window !== 'undefined';
  const specifier = inBrowser ? `${indexURL ?? '/pyodide/'}pyodide.mjs` : 'pyodide';
  const module = (await import(/* webpackIgnore: true */ specifier)) as {
    loadPyodide: typeof LoadPyodide;
  };
  return module.loadPyodide;
}

async function load(options: PythonInitOptions): Promise<void> {
  // `exactOptionalPropertyTypes` means an explicit `undefined` is not the same
  // as an absent key, and Pyodide reads the key rather than its value.
  const config: { indexURL?: string } = {};
  if (options.indexURL) config.indexURL = options.indexURL;

  const loadPyodide = await resolveLoader(options.indexURL);
  const loaded = await loadPyodide(config);

  /*
   * stdout and stderr are set once, for the whole interpreter, and routed into
   * whichever run is active.
   *
   * These take the raw bytes rather than Pyodide's `batched` helper, which
   * hands over one completed line at a time with the newline stripped. Adding
   * a newline back is right for a line that really ended in one and wrong for
   * everything else — and `input()` writes a prompt that deliberately does
   * not. Under `batched`, `input("Name: ")` arrived as `Name: \n` and put the
   * learner's answer on the wrong line.
   *
   * `isatty` is true because the sandbox stands in for a terminal. It makes
   * Python line-buffer, so a prompt is pushed out before the program blocks
   * waiting for an answer, exactly as it is at a real prompt.
   */
  const outDecoder = new TextDecoder();
  const errDecoder = new TextDecoder();
  loaded.setStdout({
    isatty: true,
    write: (buffer: Uint8Array) => {
      captured.stdout += outDecoder.decode(buffer, { stream: true });
      return buffer.length;
    },
  });
  loaded.setStderr({
    isatty: true,
    write: (buffer: Uint8Array) => {
      captured.stderr += errDecoder.decode(buffer, { stream: true });
      return buffer.length;
    },
  });

  /*
   * `input()` reads from here. The callback is synchronous, which is what lets
   * Python block on it: CPython is waiting inside a C call while JavaScript
   * returns a string. In the browser the same callback is backed by
   * `Atomics.wait` in a worker, and nothing on the Python side changes.
   *
   * Returning null is end of input, which raises EOFError — the same thing
   * real Python does when a script's input runs out.
   */
  loaded.setStdin({ stdin: () => stdinQueue.shift() ?? null });

  installInterruptBuffer(loaded);
  loaded.runPython(HARNESS);
  python = loaded;
}

/**
 * Gives the interpreter a channel to be stopped through.
 *
 * `SharedArrayBuffer` needs cross-origin isolation, which a host may not have.
 * Rather than refusing to load, this falls back and records that it did.
 */
function installInterruptBuffer(loaded: PyodideInterface): void {
  try {
    interruptBuffer = new Uint8Array(new SharedArrayBuffer(1));
    interruptIsShared = true;
  } catch {
    interruptBuffer = new Uint8Array(1);
    interruptIsShared = false;
  }
  loaded.setInterruptBuffer(interruptBuffer);
}

/**
 * Whether a run already in progress can be stopped.
 *
 * False means the host has no `SharedArrayBuffer`, so an infinite loop will
 * hang until the tab is closed. Chapter 6 lesson 3 teaches infinite loops on
 * purpose, so the app should check this and say so rather than let a learner
 * discover it.
 */
export function canInterruptRunningCode(): boolean {
  return interruptIsShared;
}

/**
 * One learner, one lesson.
 *
 * Holds its own namespace and its own directory, so a name bound in one lesson
 * is not visible in the next and neither are its files.
 *
 * ### What a session does not isolate
 *
 * There is one CPython, so `sys.modules` is shared. A module imported in one
 * session stays imported in another, and a session that edits a module's
 * attributes changes it for everybody. That matters in exactly one place —
 * Chapter 11, where a learner writes a module and imports it — and the fix
 * there is `reset()`, which drops any module that came from a session
 * directory. Everything Chapters 1 to 10 do is unaffected.
 */
export class Session {
  readonly #directory: string;
  #namespace: unknown;
  #closed = false;

  constructor(directory: string) {
    this.#directory = directory;
    this.#namespace = freshNamespace();
    interpreter().runPython(enterDirectory(directory));
  }

  /** Where this session's files live inside the sandbox. */
  get directory(): string {
    return this.#directory;
  }

  /**
   * Runs one submission.
   *
   * A failing snippet resolves rather than rejecting: being wrong is the
   * normal case in a course, and `RunResult.error` is where it is reported.
   * This rejects only when the package itself is misused.
   *
   * `stdin` is the answers `input()` will read, in order. A prompt with no
   * answer left raises `EOFError`, which is what real Python does at the end
   * of a script's input.
   */
  async run(code: string, stdin: readonly string[] = []): Promise<RunResult> {
    this.#assertOpen();
    const py = interpreter();

    captured.stdout = '';
    captured.stderr = '';
    stdinQueue = [...stdin];

    /*
     * A pending stop is held back while this package does its own bookkeeping.
     *
     * CPython reads the stop byte during *any* execution, including the two
     * lines below that re-enter the session directory. Left set, a stop
     * requested between runs would be spent on the housekeeping and surface as
     * a KeyboardInterrupt thrown from inside `Session.run` rather than as an
     * interrupted result. The learner's code is the only thing a stop may
     * reach, so the byte goes back just before it starts.
     */
    const pending = this.#takeInterrupt();

    // Every run re-enters the session's own directory. Another session may
    // have changed the process-wide working directory in between.
    py.runPython(enterDirectory(this.#directory));

    const run = harnessFunction('_vpy_run') as (
      code: string,
      namespace: unknown,
    ) => string | PromiseLike<string>;

    this.#restoreInterrupt(pending);

    let raw: string;
    try {
      // A string for ordinary code, an awaitable only when the snippet has
      // `await` at its top level. See `_vpy_run` for why the two are split.
      raw = await run(code, this.#namespace);
    } finally {
      stdinQueue = [];
      /*
       * The stop byte is cleared *after* the run, never before.
       *
       * Clearing it first looks tidier and breaks the feature: a stop
       * requested while nothing was running would be wiped by the very run it
       * was meant to prevent. CPython only reads the byte while executing, so
       * a request made between runs has to survive until one starts.
       */
      this.#clearInterrupt();
    }

    const parsed = JSON.parse(raw) as { error: PyError | null; interrupted: boolean };

    /*
     * A traceback goes to stderr, exactly as it does at a real prompt. The
     * harness returns it structured as well, so an objective can ask what kind
     * of failure it was without matching prose. Both are the same text.
     */
    if (parsed.error) captured.stderr += parsed.error.traceback;

    return {
      stdout: captured.stdout,
      stderr: captured.stderr,
      error: parsed.error,
      interrupted: parsed.interrupted,
    };
  }

  /**
   * Runs a snippet under a line tracer, for a `trace` block.
   *
   * Traces in its own throwaway namespace, never this session's, so generating
   * one cannot leave names behind.
   *
   * Refuses a snippet that would produce more than {@link TRACE_ROW_LIMIT}
   * rows. A sixty-row table is already at the edge of readable, and a loop over
   * ten thousand items is the wrong snippet rather than a big trace.
   *
   * Resolves immediately today. The promise is contractual rather than
   * incidental: the browser transport posts this to a worker, and every caller
   * is written against the asynchronous shape already.
   */
  // eslint-disable-next-line @typescript-eslint/require-await -- see above
  async trace(code: string): Promise<TraceRow[]> {
    this.#assertOpen();

    const traceFn = harnessFunction('_vpy_trace') as (code: string, limit: number) => string;
    const parsed = JSON.parse(traceFn(code, TRACE_ROW_LIMIT)) as {
      rows: TraceRow[];
      overflow: boolean;
      error: PyError | null;
    };

    if (parsed.error) {
      throw new Error(
        `Cannot trace a snippet that fails. It raised ${parsed.error.type}: ` +
          parsed.error.message,
      );
    }
    if (parsed.overflow) {
      throw new Error(
        `This snippet traces to more than ${String(TRACE_ROW_LIMIT)} rows. A trace that long is ` +
          'unreadable — shorten the loop rather than raising the limit.',
      );
    }
    return parsed.rows;
  }

  /**
   * Every name the learner has defined, as an objective sees it.
   *
   * Modules and dunders are left out. A lesson that imports `json` does not
   * want the module arriving as a variable.
   */
  globals(): Record<string, PyValue> {
    this.#assertOpen();
    const snapshot = harnessFunction('_vpy_snapshot') as (ns: unknown) => string;
    return JSON.parse(snapshot(this.#namespace)) as Record<string, PyValue>;
  }

  /** The files this session can see. */
  get files(): SandboxFileSystem {
    this.#assertOpen();
    return createFileSystem(this.#directory);
  }

  /**
   * Asks the running program to stop, by raising `KeyboardInterrupt` inside it.
   *
   * Only reaches code that is already running when the host has
   * `SharedArrayBuffer` — see {@link canInterruptRunningCode}. Otherwise it
   * takes effect at the start of the next run, which is enough to clear a
   * pending stop but not to rescue a hung one.
   */
  interrupt(): void {
    this.#assertOpen();
    if (interruptBuffer) interruptBuffer[0] = 2;
  }

  /**
   * Forgets everything: names, and any module written from this directory.
   *
   * Modules are dropped from `sys.modules` because Chapter 11 has a learner
   * write `helper.py` and import it. Without this, fixing the file and running
   * again would import the old one from cache, and the lesson would teach that
   * editing a module does nothing.
   */
  reset(): void {
    this.#assertOpen();
    const py = interpreter();
    this.#namespace = freshNamespace();
    py.runPython(
      [
        'import sys as _vpy_sys',
        'for _vpy_name, _vpy_mod in list(_vpy_sys.modules.items()):',
        `    _vpy_file = getattr(_vpy_mod, "__file__", None) or ""`,
        `    if _vpy_file.startswith(${JSON.stringify(this.#directory)}):`,
        '        del _vpy_sys.modules[_vpy_name]',
      ].join('\n'),
    );
  }

  /** Frees the namespace. Nothing may be run afterwards. */
  close(): void {
    if (this.#closed) return;
    destroy(this.#namespace);
    this.#closed = true;
  }

  /**
   * Clears a pending stop, once a run has ended.
   *
   * Without this, one interrupt would stop every later run: the byte stays set
   * until CPython reads it, and it only reads it while executing.
   */
  #clearInterrupt(): void {
    if (interruptBuffer) interruptBuffer[0] = 0;
  }

  /** Lifts any pending stop, and reports what it was. */
  #takeInterrupt(): number {
    if (!interruptBuffer) return 0;
    const pending = interruptBuffer[0] ?? 0;
    interruptBuffer[0] = 0;
    return pending;
  }

  /** Puts back a stop taken by {@link Session.takeInterrupt}. */
  #restoreInterrupt(pending: number): void {
    if (interruptBuffer && pending !== 0) interruptBuffer[0] = pending;
  }

  #assertOpen(): void {
    if (this.#closed) throw new Error(CLOSED);
  }
}

/**
 * A session for a lesson or a lab.
 *
 * Synchronous by design, so a component can make one during render. Every
 * caller gets its own namespace and its own directory.
 */
export function createLabSession(options: SessionOptions = {}): Session {
  interpreter();
  sessionCount += 1;
  const directory = options.cwd ?? `/home/learner/session-${sessionCount}`;
  return new Session(directory);
}

/** The loaded interpreter, or a clear message about the missing await. */
function interpreter(): PyodideInterface {
  if (!python) throw new Error(NOT_READY);
  return python;
}

/**
 * One of the harness functions, typed at the point it is fetched.
 *
 * Pyodide types `globals` loosely, so reaching through it is an `any` call and
 * every use of the result is unchecked. Naming the shape here means the cast
 * happens once, in one place, instead of at each of the three call sites.
 */
function harnessFunction(name: string): unknown {
  const globals = interpreter().globals as unknown as { get(key: string): unknown };
  return globals.get(name);
}

/**
 * The parts of the Emscripten filesystem this package uses.
 *
 * Pyodide does not type `FS`, so it is declared here rather than reached
 * through `any`. Only the six calls below are used, and narrowing to them means
 * a Pyodide upgrade that moves one is a compile error rather than a runtime
 * one.
 */
interface EmscriptenFileSystem {
  readFile(path: string, options: { encoding: 'utf8' }): string;
  writeFile(path: string, data: string, options: { encoding: 'utf8' }): void;
  analyzePath(path: string): { exists: boolean };
  readdir(path: string): string[];
  unlink(path: string): void;
}

/** An empty Python dict for code to run in. */
function freshNamespace(): unknown {
  return interpreter().runPython('{}') as unknown;
}

/** Frees a namespace proxy, where the host hands out ones that need it. */
function destroy(namespace: unknown): void {
  const proxy = namespace as { destroy?: () => void };
  if (typeof proxy.destroy === 'function') proxy.destroy();
}

/**
 * The sandbox filesystem, rooted at one session's directory.
 *
 * Relative paths resolve against that directory, so a check can ask for
 * `notes.txt` and get the one the lesson just wrote. Absolute paths are left
 * alone, because Chapter 9 lesson 3 teaches the difference and a lab there
 * needs both to behave.
 */
function createFileSystem(directory: string): SandboxFileSystem {
  const fs = interpreter().FS as unknown as EmscriptenFileSystem;
  const resolve = (path: string): string => (path.startsWith('/') ? path : `${directory}/${path}`);

  return {
    read(path) {
      return fs.readFile(resolve(path), { encoding: 'utf8' });
    },
    write(path, contents) {
      fs.writeFile(resolve(path), contents, { encoding: 'utf8' });
    },
    exists(path) {
      return fs.analyzePath(resolve(path)).exists;
    },
    list(path = '.') {
      const entries = fs.readdir(resolve(path));
      return entries.filter((name) => name !== '.' && name !== '..').sort();
    },
    remove(path) {
      fs.unlink(resolve(path));
    },
  };
}

/** Lets the tests start from nothing. Not part of the public surface. */
export function resetPythonForTesting(): void {
  python = null;
  loading = null;
  interruptBuffer = null;
  interruptIsShared = false;
  sessionCount = 0;
}
