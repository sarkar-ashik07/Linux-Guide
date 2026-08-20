/**
 * The contract between the engine and everything that reads it.
 *
 * `packages/curriculum` declares the shapes an objective needs for itself, word
 * for word, and does **not** import this package. That is the same arrangement
 * `vsql` has with `QueryEngine`, and for the same reasons: the two packages can
 * be built in either order, and a test can hand an objective a fake run result
 * without loading CPython.
 *
 * Both sides are structural, so the shapes below must stay identical to the
 * ones in `curriculum`. Widening a field here would compile and then fail to
 * assign at the one place it matters.
 */

/**
 * A Python value, as an objective sees it.
 *
 * Anything JSON can carry arrives as itself, so a check can say
 * `globals.total === 15` and mean it. A string `'15'` stays a string, which is
 * the whole point in a course whose second chapter is about types.
 *
 * Anything JSON cannot carry — a function, a class, an open file — arrives as
 * {@link PyOpaque} rather than being dropped or stringified. A check that sees
 * one can still assert the name exists and read what Python calls it.
 */
export type PyValue = string | number | boolean | null | PyValue[] | PyObject | PyOpaque;

export interface PyObject {
  [key: string]: PyValue;
}

/** A value with no JSON form, carrying what `repr()` said about it. */
export interface PyOpaque {
  /** Always present, and the marker that tells this apart from a dict. */
  repr: string;
  /** The class name, e.g. `function`, `TextIOWrapper`. */
  pyType: string;
}

/** Whether a value came back as {@link PyOpaque}. */
export function isOpaque(value: PyValue): value is PyOpaque {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && 'pyType' in value;
}

/**
 * What went wrong, taken apart.
 *
 * The course teaches reading a traceback from Chapter 1 lesson 2, so the raw
 * text is kept verbatim in `traceback` and never reformatted. The other fields
 * exist so an objective can assert on the kind of failure without matching
 * against prose that a Python upgrade may reword.
 */
export interface PyError {
  /** The exception class, e.g. `TypeError`. */
  type: string;
  /** The message alone, without the class name in front of it. */
  message: string;
  /** The whole traceback, exactly as Python wrote it. */
  traceback: string;
  /**
   * 1-based line of the submitted code that raised, where the failure happened
   * in the learner's own code. Null when it happened inside the library.
   */
  line: number | null;
}

/**
 * What one submission did.
 *
 * `stdout` and `stderr` are separate and must stay that way. It is the same
 * split `ObjectiveContext` makes between `output` and `errorOutput` in the
 * Linux course, and the bug it prevents is already documented there: a check
 * written against `stdout` will never see a traceback.
 */
export interface RunResult {
  stdout: string;
  stderr: string;
  /** Null when the code ran to the end. */
  error: PyError | null;
  /** True when the run was stopped rather than finishing on its own. */
  interrupted: boolean;
}

/**
 * One step of execution, for a `trace` block.
 *
 * **`state` is what the variables held _before_ `line` ran, not after.** That
 * is how `sys.settrace` reports it and how a debugger presents it, and an
 * author who assumes otherwise will write notes that are off by one row. The
 * first row of any trace is therefore the first line with nothing defined yet.
 */
export interface TraceRow {
  /** 1-based line number in the traced snippet. */
  line: number;
  /** Variable name to `repr()`, as Python would print it. */
  state: Record<string, string>;
}

/** How many rows a trace may hold before it is refused. */
export const TRACE_ROW_LIMIT = 60;

/**
 * The sandbox filesystem, as a lab or a project sees it.
 *
 * Backed by the in-memory filesystem CPython is running on, so a file written
 * by `open()` inside a lesson is the same file this reads. It does not survive
 * a reload, and Chapter 9 says so on the page rather than letting a learner
 * find out.
 */
export interface SandboxFileSystem {
  /** The file's contents. Throws when it is not there. */
  read(path: string): string;
  write(path: string, contents: string): void;
  exists(path: string): boolean;
  /** File and directory names directly inside `path`, sorted. */
  list(path?: string): string[];
  remove(path: string): void;
}

export interface SessionOptions {
  /**
   * Where the session starts, inside the sandbox.
   *
   * Each session gets a directory of its own, so one lesson's `notes.txt`
   * cannot be read by the next. A milestone lab sets this to somewhere the
   * learner has never been, which is a schema rule in the curriculum.
   */
  cwd?: string;
}

/** How to find the WebAssembly build. Node resolves it unaided. */
export interface PythonInitOptions {
  /** Directory or URL the Pyodide assets are served from. */
  indexURL?: string;
}
