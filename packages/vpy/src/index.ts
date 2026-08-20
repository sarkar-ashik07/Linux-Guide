/**
 * @linuxguide/vpy — real CPython, in the browser and in Node.
 *
 * This package does not implement Python. It wraps CPython compiled to
 * WebAssembly, so the thing running a learner's code is the language itself.
 * `vsh` has to earn "the emulator never lies" with declared flags and a
 * fail-closed parser; there is no gap here to close, because there is no second
 * implementation to disagree with.
 *
 * Where the sandbox does differ from a learner's own machine, it is written
 * down rather than smoothed over. `docs/curriculum/python/engine.md` holds the
 * list, and it is short: threads will not start, `multiprocessing` will not
 * start, and `errno` numbers are Emscripten's rather than Linux's.
 *
 * Loading is asynchronous, and so is running — a learner's snippet can loop
 * forever and must be interruptible. `Objective.check` in the curriculum stays
 * synchronous: it is handed a finished {@link RunResult}, never a promise.
 *
 * @example
 * await initPython();
 * const session = createLabSession();
 * const result = await session.run('print(1 + 1)');
 * result.stdout; // '2\n'
 */

export {
  Session,
  canInterruptRunningCode,
  createLabSession,
  initPython,
  isPythonReady,
} from './runtime';
export { TRACE_ROW_LIMIT, isOpaque } from './types';
export type {
  PyError,
  PyObject,
  PyOpaque,
  PyValue,
  PythonInitOptions,
  RunResult,
  SandboxFileSystem,
  SessionOptions,
  TraceRow,
} from './types';
