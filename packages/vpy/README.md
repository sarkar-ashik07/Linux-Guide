# `@linuxguide/vpy`

Real CPython, compiled to WebAssembly, with the sandbox the Python course is taught in.

**This package does not implement Python.** It wraps [Pyodide](https://pyodide.org), so the
thing running a learner's code is CPython itself. `vsh` has to earn "the emulator never lies"
with declared flags and a fail-closed parser. There is no gap here to close, because there is
no second implementation to disagree with.

```ts
await initPython();
const session = createLabSession();

const result = await session.run('print(1 + 1)');
result.stdout; // '2\n'
```

## What it gives a lesson

| Call                  | For                                                        |
| --------------------- | ---------------------------------------------------------- |
| `session.run()`       | Everything. Returns stdout, stderr and a described error.  |
| `session.trace()`     | `trace` blocks — execution row by row, with variable state |
| `session.globals()`   | What the learner defined, for an objective to check        |
| `session.files`       | The sandbox filesystem, for Chapter 9 and every project    |
| `session.interrupt()` | Stopping a loop that will not end                          |
| `session.reset()`     | Forgetting names, and any module written in this session   |

## The three things to know before changing it

**`run` is asynchronous and `check` is not.** A learner's snippet can loop forever and must be
interruptible, so `run` returns a promise. `Objective.check` in the curriculum stays
synchronous — it is handed a finished `RunResult`. An agent that makes `check` return a
promise has broken all three courses.

**Only code with top-level `await` goes through the event loop.** Chapter 18 writes `await` at
the top level of a lesson and needs the loop. Everything else must not touch it: a coroutine
is resumed from inside Pyodide's loop, and a `KeyboardInterrupt` raised there escapes the
handler and leaves the session wedged. `_vpy_run` asks the compiled code whether it is a
coroutine and picks a path. This was a real bug, and the divergence suite covers it.

**A pending stop is held back during bookkeeping.** CPython reads the interrupt byte during
_any_ execution, including this package re-entering the session directory. Left set, a stop
requested between runs is spent on the housekeeping instead of the learner's code. `run` lifts
it, does its work, and puts it back immediately before the snippet starts.

## Where the sandbox differs from a real machine

Three things, all disclosed in
[`docs/curriculum/python/engine.md`](../../docs/curriculum/python/engine.md) and all pinned by
`tests/divergence.test.ts`:

| Divergence                         | Consequence                             |
| ---------------------------------- | --------------------------------------- |
| `threading.Thread().start()` fails | Chapter 18 lesson 4 is a reading lesson |
| `multiprocessing.Pool()` fails     | Chapter 18 lesson 5 is a reading lesson |
| `errno.ENOENT` is 44, not 2        | Chapter 9 lesson 1 carries a note       |

`tests/divergence.test.ts` is the `vpy` equivalent of `tests/honesty.test.ts` in `vsh`. A
failure there is never a bug to fix in this package — it means a divergence appeared or went
away, and the disclosure needs a person.

## Tests

```bash
pnpm --filter @linuxguide/vpy test
```

67 tests, about two and a half seconds. They share one interpreter: the suite runs in a single
fork with `isolate: false`, because one CPython per test file was enough to have the runner
killed for running out of memory.
