# The engine — `packages/vpy`

The runtime the course runs on. Read [teaching-model.md](teaching-model.md) first; the
blocks described there set the requirements here.

> **Status: spiked and verified in Node, 2026-08-19.** Every question in section 6 was run
> against Pyodide 314.0.5 (CPython 3.14.2). The results are recorded there. Two things
> changed as a result: Chapter 18 lessons 4 and 5 are settled, and the download is much
> smaller than assumed.
>
> **Still unverified: everything browser-specific.** Node has no `SharedArrayBuffer` header
> requirement and no Web Worker, so cross-origin isolation and worker-backed `input()` remain
> **[verify]**. The mechanisms they rest on are proven; the browser plumbing is not.

---

## 1. The decision: real CPython, not an emulator

`vsh` implements a shell. It has to earn "the emulator never lies" with `knownFlags`, a
fail-closed parser and an honesty test that walks the registry.

`vsql` does not implement SQL. It wraps SQLite compiled to WebAssembly, and gets the same
guarantee for free, because the thing answering is SQLite.

**`vpy` follows `vsql`.** It wraps [Pyodide](https://pyodide.org), which is CPython compiled
to WebAssembly. It does not implement Python.

This is not a convenience. Implementing enough Python to teach Chapters 1–18 honestly is
years of work and would fail non-negotiable 1 within a month. Every wrong float, every
missing dunder, every divergent error message is a thing a learner has to unlearn. With real
CPython there is no gap between the course and the language, because they are the same
program.

**The cost is size and a set of real limitations.** Sections 4 and 5 are those limitations,
stated plainly, because a course that pretends they do not exist will teach something false
about concurrency in Chapter 18.

---

## 2. What the blocks require of it

| Block     | Needs                                                         |
| --------- | ------------------------------------------------------------- |
| `example` | Run a snippet, capture stdout and stderr                      |
| `predict` | The same, plus the real output to compare against             |
| `trace`   | **Line-level execution tracing with variable state**          |
| `fix`     | Run broken code and capture the real traceback                |
| `drill`   | Run a snippet, check behaviour                                |
| `lab`     | A persistent session across several submissions               |
| Project   | A filesystem, multiple modules, stdin, and a process-like run |

Two of these are unusual and drive the design: the tracer, and the persistent session.

---

## 3. The shape of the package

```
packages/vpy/
  src/
    index.ts        // public API
    runtime.ts      // Pyodide bootstrap and the worker
    session.ts      // a persistent interpreter with its own namespace
    trace.ts        // the line tracer
    fs.ts           // the sandbox filesystem
    types.ts
    fixtures/       // the files projects and labs are given
```

### The API

```ts
/** Loaded once at bootstrap. Everything after is against a ready runtime. */
export function initPython(): Promise<void>;

/** A fresh interpreter with its own namespace and filesystem. */
export function createLabSession(options?: SessionOptions): PySession;

export interface PySession {
  /** Run a snippet. Resolves when it finishes, is interrupted, or times out. */
  run(code: string, stdin?: string[]): Promise<RunResult>;
  /** Run under the line tracer. Used to generate `trace` blocks at build time. */
  trace(code: string): Promise<TraceRow[]>;
  /** Every name currently defined, for lab objectives. */
  globals(): Record<string, PyValue>;
  files: SandboxFileSystem;
  interrupt(): void;
  reset(): void;
}

export interface RunResult {
  stdout: string;
  /** Separate from stdout. Tracebacks are here, and objectives need them apart. */
  stderr: string;
  /** The exception, structured, or null. */
  error: PyError | null;
  timedOut: boolean;
}
```

`stdout` and `stderr` are separate for the same reason `ObjectiveContext` splits `output` and
`errorOutput` today. `CLAUDE.md` already names the bug that comes from merging them.

### The async problem, and how `vsql` solved it

`vsql` loads asynchronously and then runs synchronously, so `Objective.check` stays
synchronous. **Python cannot do that**, because a learner's snippet can loop forever and must
be interruptible.

So the split is different:

- **`run()` is async.** It posts to a worker and awaits the result.
- **`check()` stays synchronous.** It receives a `RunResult` that has already been computed.

The runner awaits the run, then hands the finished result to the objectives. `Objective.check`
must not become `Promise<boolean>` — that would break both existing courses. This is the same
warning the SQL plan carries, and it is the most likely thing for an implementer to get wrong.

### It runs in a Web Worker, and that is not optional

An infinite `while True:` on the main thread freezes the tab, and Chapter 6 lesson 3 teaches
infinite loops on purpose. So:

- Pyodide is loaded in a **Web Worker**.
- Interruption uses a `SharedArrayBuffer` interrupt buffer. **Verified.**
  `setInterruptBuffer` stops a tight pure-Python `while True` in **4ms**, and also stops a
  50-million-iteration `for` loop. The interpreter stays usable afterwards, so a learner who
  writes an infinite loop does not lose their session.
- `SharedArrayBuffer` needs cross-origin isolation — `COOP: same-origin` and
  `COEP: require-corp` headers. **[verify]** These must be added to `next.config.ts`, and
  they can break third-party embeds elsewhere in the app. Check the whole site under them
  before committing to it.
- A wall-clock timeout is the fallback for when interruption fails.

`input()` also needs the worker: it must block Python while JavaScript waits for a keystroke.
**Half verified.** `setStdin` with a **synchronous** JS callback works — `input()` returns the
supplied string and `type()` confirms `str`. That is the hard part, because it proves Python
blocks on a JS call. Backing that callback with `Atomics.wait` in a worker is the remaining
**[verify]**, and it is ordinary worker plumbing rather than a Pyodide question.

Chapters 2, 4 and 6 and Projects 1–3 all depend on `input()`, so this stays on the critical
path.

### The tracer

`trace` blocks are generated at build time, never authored. The mechanism is `sys.settrace`
with a per-line callback that snapshots the local namespace.

```python
def _tracer(frame, event, arg):
    if event == "line":
        _rows.append({"line": frame.f_lineno, "state": _snapshot(frame.f_locals)})
    return _tracer
```

Three things to get right:

1. **Snapshot, do not reference.** `f_locals` is live. Storing it gives every row the final
   state, which is the most plausible way to ship a wrong trace.
2. **Only trace the learner's frame.** Stepping into `print` produces hundreds of useless
   rows.
3. **Cap the row count.** A loop over 10,000 items must fail the build, not produce a
   10,000-row table. The cap is 60 rows; a snippet that exceeds it is the wrong snippet.

Because traces are generated at build time, this runs in Node rather than the browser.
**Verified: Pyodide under Node works**, and it is the right choice over the build machine's
own CPython. Same engine as the browser means the committed trace cannot disagree with what
the learner sees, which is the entire point of generating it.

---

## 4. What Pyodide cannot do

**This section is the honesty budget of the course.** Every item is something a lesson must
either avoid or disclose.

| Limitation                       | Which chapter it hits | The answer                                     |
| -------------------------------- | --------------------- | ---------------------------------------------- |
| **Threads cannot start**         | Ch 18 lesson 4        | Confirmed. Disclose — see below.               |
| **`multiprocessing.Pool` fails** | Ch 18 lesson 5        | Confirmed. Disclose — see below.               |
| **`errno` numbers differ**       | Ch 9, Ch 10           | Confirmed. Disclose — see below.               |
| No sockets                       | Ch 14, Capstone       | Bundled fixtures; HTTP via the browser's fetch |
| Filesystem is in memory          | Ch 9, all projects    | Verified working. It resets — say so           |
| No `subprocess`                  | Not taught            | Out of scope anyway                            |
| Not every PyPI package           | Ch 11 lesson 6        | Use packages Pyodide ships                     |

Both import fine and fail only when used, which is worse than failing at import: a learner
gets a working `import threading` and then a `RuntimeError`. The lesson must say why.

### The errno divergence — small, real, and it must be disclosed

```
Pyodide:        [Errno 44] No such file or directory: 'missing.json'
Linux CPython:  [Errno  2] No such file or directory: 'missing.json'
```

`errno.ENOENT` is **44** here and **2** on the learner's machine, because Emscripten numbers
its errnos differently. The message text is identical and the exception type is identical, so
nothing about `FileNotFoundError` is taught wrongly. Only the number differs.

This is exactly the class of thing non-negotiable 1 exists for. It is too small to change the
design and too real to leave unsaid, so:

- Chapter 9 lesson 1 carries a one-line `note` the first time an errno appears on screen.
- Any transcript showing an errno is captured from **this** engine, so the course is at least
  self-consistent.
- The learner is told the number is an implementation detail and the name is what matters.

### `input()` is answered before the program starts

The sandbox has no keyboard to wait on, so a block that calls `input()` declares its answers
and the engine hands them over as the program asks. Nothing ever pauses.

The visible consequence is that consecutive prompts print on one line:

```
First name: Last name: Ada Lovelace
```

**This is not a divergence.** It is exactly what real CPython prints when a script's input
comes from a file rather than a terminal, and Chapter 2 lesson 5 shows this output and says
so on the page. A learner who ran the same file at their own prompt would see it stop at each
question; both are the same program behaving correctly for its input.

One real bug lived here and is fixed. A prompt ends without a newline, and the output writer
used to hand over completed lines only — so an unflushed prompt sat in CPython's buffer and
surfaced inside a _later_ run. `_vpy_flush` now empties both buffers at the end of every run
and trace, and `tests/runtime.test.ts` pins five cases against it.

### Chapter 18 is the real problem, and it needs an honest answer

Chapter 18 teaches threads, the GIL and `multiprocessing`. **Measured, both are unavailable:**

```
threading.Thread(...).start()  ->  RuntimeError: can't start new thread
multiprocessing.Pool(2)        ->  fails to load
```

**This is a genuine conflict with non-negotiable 1**, and it is now a fact rather than a
worry. It must be resolved in the content rather than papered over.

Three options, in order of preference:

1. **Teach it as reading, not running.** Lessons 4 and 5 become explanation, traced diagrams,
   real measured output from CPython shown as a transcript, and quiz plus predict blocks
   instead of labs. The lesson states on screen that this code needs a real Python and gives
   the learner exactly what to run at home. This is honest, it costs the interactive console
   for two lessons, and it is the recommended option.
2. **Narrow the chapter** to `async` only, and move threads and processes to a later course.
   Honest, but leaves the diagnosis in lesson 1 half-answered.
3. **Emulate.** Rejected. It is the exact failure `CLAUDE.md` describes with `ls -S`.

**Take option 1.** It preserves the chapter and breaks no rule, as long as the transcripts are
**real output from a real CPython run**, captured and committed, never written from memory.
The existing transcript rule covers this and `tests/transcripts.test.ts` is the precedent for
enforcing it. Those two lessons need a CPython capture step in the build that no other lesson
needs; budget for it.

**`asyncio` works properly, and this is the good news.** Verified: three tasks each sleeping
0.3s complete in **0.32s**, not 0.9s. That is genuine concurrency, not interleaved fakery, so
lessons 1, 2, 3 and 6 — the diagnosis, `async`/`await`, `gather`, and profiling — all run
interactively. Those are the four lessons that matter most, and the chapter keeps them.

The whole Chapter 14 standard library is present. Verified individually: `datetime`,
`collections`, `itertools`, `re`, `argparse`, `logging`, `json`, `csv`, `pathlib`, `sqlite3`,
`dataclasses`, `functools`, `typing` and `unittest` all import.

---

## 5. Size, and the thing the learner will notice first

**Measured, and better than assumed.** The core runtime is 14MB on disk but **6.04MB
gzipped**, which is what the learner actually downloads:

| File                | On disk | Gzipped     |
| ------------------- | ------- | ----------- |
| `pyodide.asm.wasm`  | 9.2 MB  | 3.39 MB     |
| `python_stdlib.zip` | 2.4 MB  | 2.39 MB     |
| `pyodide.asm.mjs`   | 1.2 MB  | 0.25 MB     |
| **Total**           | 14 MB   | **6.04 MB** |

That is one large photo, not the "tens of megabytes" this document first assumed. It is still
six times `sql.js`, so it stays a product problem — but a manageable one, and it does not
threaten the course.

Boot after download is **1.4 seconds** in Node. Browser will be slower; measure it.

Note that `python_stdlib.zip` is already compressed, so it does not shrink further. Serving it
with gzip on top wastes CPU for nothing.

What has to happen:

- **Load only on lesson routes**, never on the home page, the chapter list or the marketing
  pages.
- **Start loading when a lesson link is hovered or the lesson page begins rendering**, not
  when the learner first clicks Run.
- **A real progress indicator.** A spinner with no percentage on a 20-second download reads
  as broken.
- **Cache it hard.** Second visit must be instant.
- **The first `read` blocks must be usable while it loads.** A learner should be reading
  Chapter 1 lesson 1 while Python arrives in the background. The console is not needed on
  screen one.
- **[verify]** Measure the real cost of the minimal build on a mid-range phone over 4G. If
  first meaningful interaction is worse than about 15 seconds, the packaging plan needs
  rethinking before content is written.

Load only the core runtime. Do not preload `micropip`, NumPy or anything else the course does
not need in Chapters 1–15.

---

## 6. The spike — results

Run 2026-08-19 against **Pyodide 314.0.5 / CPython 3.14.2** under Node 24. Scripts are
throwaway and were not committed; they are trivial to rebuild from the table.

| #   | Question                                                    | Result                                                            |
| --- | ----------------------------------------------------------- | ----------------------------------------------------------------- |
| 1   | Does `setInterruptBuffer` stop a tight pure-Python loop?    | **Yes.** 4ms. Interpreter survives. Ch 6 lesson 3 is safe.        |
| 2   | Does blocking `input()` work?                               | **Yes**, via sync `setStdin`. Worker backing still open.          |
| 3   | Does cross-origin isolation break anything else in the app? | **Not testable in Node.** Still open.                             |
| 4   | Is `sys.settrace` usable and fast enough?                   | **Yes.** 8 rows in 1ms; 4,002 rows in 12ms. Steps into functions. |
| 5   | What does the learner actually download?                    | **6.04 MB gzipped.** Boots in 1.4s. Better than assumed.          |
| 6   | Does `asyncio` work for Ch 18 lessons 2–3?                  | **Yes, genuinely concurrent.** 3×0.3s tasks in 0.32s.             |
| 7   | Do threads and `multiprocessing` work?                      | **No.** `RuntimeError: can't start new thread`. Option 1.         |
| 8   | Does the filesystem support Chapter 9?                      | **Yes.** Read, write, append, `pathlib`, CSV, JSON, modules.      |

### What the spike changed

1. **Chapter 18 lessons 4 and 5 become read-only lessons** with committed CPython output.
   Lessons 1, 2, 3 and 6 stay interactive. The chapter survives intact.
2. **The size worry shrank.** 6MB gzipped is a normal web payload, not a blocker.
3. **A new divergence was found** — `errno` numbering — and section 4 now discloses it.
4. **The trace example in `teaching-model.md` was wrong.** State is captured _before_ a line
   runs, not after. That doc is corrected, and it is a warning about how easily an authored
   trace goes wrong.

### Still open

Only browser plumbing, and none of it is a Pyodide question:

- Cross-origin isolation headers, and their effect on the rest of the site.
- `Atomics.wait` backing the stdin callback inside a real Worker.
- First-load time on a mid-range phone over 4G.

Answer these when `packages/vpy` is built. Nothing in the programme depends on the answers.

### Two findings worth carrying into content work

- **The float digits in the roadmap are correct.** `0.1 + 0.2` gives
  `0.30000000000000004` and `10 / 3` gives `3.3333333333333335`, exactly as Chapter 1
  lesson 4 claims. Verified rather than remembered.
- **The `TypeError` in Chapter 2 lesson 5 is verbatim right:**
  `TypeError: can only concatenate str (not "int") to str`.
