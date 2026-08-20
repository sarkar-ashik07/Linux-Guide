/**
 * Predicates for Python objectives.
 *
 * The sibling of `checks.ts` and `sql-checks.ts`, and it obeys the same rule,
 * harder: objectives assert on **behaviour**, never on the text the learner
 * typed.
 *
 * Matching source teaches copying. Python has no single right spelling — these
 * are all correct answers to "add up the prices":
 *
 *     total = 0                     total = sum(prices)
 *     for p in prices:
 *         total = total + p
 *
 * A check that matches text accepts one and rejects the others, which is the
 * exact failure CLAUDE.md names: a solution proves completability, not
 * reachability. If the goal says "add them up", check the sum.
 *
 * There is exactly one form-based helper, at the bottom of this file, for the
 * rare goal that really is about shape. It is documented as the exception it
 * is, and a chapter needing more than one of them is written wrong.
 */

import type { PyObject, PyOpaque, PyValue, PythonObjectiveContext } from './python-types';

/* ------------------------------------------------------------------------- *
 * Output
 * ------------------------------------------------------------------------- */

/**
 * Whether the program printed something.
 *
 * Whitespace-insensitive at the ends and case-sensitive in the middle, because
 * Python is. A lesson that wants exact output should use {@link printedExactly}.
 */
export function printed(context: PythonObjectiveContext, text: string): boolean {
  return context.stdout.includes(text);
}

/** Whether stdout is exactly this, ignoring a trailing newline. */
export function printedExactly(context: PythonObjectiveContext, text: string): boolean {
  return context.stdout.replace(/\n$/, '') === text.replace(/\n$/, '');
}

/** The printed lines, with the trailing blank one dropped. */
export function printedLines(context: PythonObjectiveContext): string[] {
  const trimmed = context.stdout.replace(/\n$/, '');
  return trimmed === '' ? [] : trimmed.split('\n');
}

/** Whether the program printed nothing at all. */
export function printedNothing(context: PythonObjectiveContext): boolean {
  return context.stdout === '';
}

/* ------------------------------------------------------------------------- *
 * Success and failure
 * ------------------------------------------------------------------------- */

/** Whether the code ran to the end. */
export function succeeded(context: PythonObjectiveContext): boolean {
  return context.error === null;
}

/**
 * Whether it failed with this exception.
 *
 * Matches the class name, not the message. A message is prose that a Python
 * release may reword; the class is the contract. Chapter 10 has labs that are
 * meant to fail, and this is how they are checked.
 */
export function raised(context: PythonObjectiveContext, exception: string): boolean {
  return context.error?.type === exception;
}

/** Whether the failure message mentions something. Use sparingly. */
export function errorMentions(context: PythonObjectiveContext, text: string): boolean {
  return context.error?.message.includes(text) ?? false;
}

/* ------------------------------------------------------------------------- *
 * Names and values
 * ------------------------------------------------------------------------- */

/** Whether the learner defined this name at all. */
export function defined(context: PythonObjectiveContext, name: string): boolean {
  return Object.prototype.hasOwnProperty.call(context.globals, name);
}

/**
 * Whether a name holds exactly this value.
 *
 * Deliberately strict about type: `'15'` is not `15`. The whole of Chapter 2 is
 * about a value having a type, and a check that blurred the two would undo it.
 */
export function holds(context: PythonObjectiveContext, name: string, expected: PyValue): boolean {
  return defined(context, name) && sameValue(context.globals[name], expected);
}

/**
 * The same, with room for floating point.
 *
 * An average or a division produces a value no author can type exactly, so a
 * goal about one states a tolerance rather than pretending to know the last
 * digit. Chapter 1 lesson 4 exists because that last digit surprises people.
 */
export function holdsNearly(
  context: PythonObjectiveContext,
  name: string,
  expected: number,
  tolerance = 0.005,
): boolean {
  const actual = context.globals[name];
  return typeof actual === 'number' && Math.abs(actual - expected) <= tolerance;
}

/**
 * Whether a name holds a value of this Python type.
 *
 * **`int` and `float` cannot be told apart here, and a lesson about the
 * difference must not use this.** A snapshot travels as JSON, and JSON has one
 * number: Python's `12` and `12.0` both arrive as `12`. Asking for `'number'`
 * says only that it is not text.
 *
 * Chapter 2 lesson 3 is entirely about that distinction, and it checks it the
 * way a learner would — by having the program print `type(x)` and asserting on
 * the `<class 'int'>` it produces. `.__name__` would be tidier to assert on and
 * is not available to that lesson: no attribute has been explained by Chapter 2,
 * and Chapter 3 lesson 5 is where a value is first asked to do something to
 * itself.
 */
export function holdsType(
  context: PythonObjectiveContext,
  name: string,
  type: 'str' | 'number' | 'bool' | 'list' | 'dict',
): boolean {
  if (!defined(context, name)) return false;
  const value = context.globals[name];
  switch (type) {
    case 'str':
      return typeof value === 'string';
    case 'bool':
      return typeof value === 'boolean';
    case 'number':
      return typeof value === 'number';
    case 'list':
      return Array.isArray(value);
    case 'dict':
      return isPlainObject(value);
  }
}

/**
 * Whether the program itself reported this type as a bare word.
 *
 * The honest way to check `int` against `float` once `.__name__` is fair game,
 * which is Chapter 3 onwards. Chapter 2 lesson 3 predates that and matches on
 * the whole `<class 'int'>` line with {@link printed} instead.
 */
export function reportedType(context: PythonObjectiveContext, type: string): boolean {
  return printedLines(context).includes(type);
}

/** Whether two values are the same, structurally and by type. */
export function sameValue(actual: PyValue | undefined, expected: PyValue): boolean {
  if (actual === undefined) return false;
  if (Array.isArray(expected)) {
    return (
      Array.isArray(actual) &&
      actual.length === expected.length &&
      expected.every((item, index) => sameValue(actual[index], item))
    );
  }
  if (isPlainObject(expected)) {
    if (!isPlainObject(actual)) return false;
    const expectedKeys = Object.keys(expected);
    return (
      expectedKeys.length === Object.keys(actual).length &&
      expectedKeys.every((key) => sameValue(actual[key], expected[key]!))
    );
  }
  return actual === expected;
}

/** Whether a value came back as something JSON could not carry. */
export function isOpaque(value: PyValue | undefined): value is PyOpaque {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && 'pyType' in value;
}

/** Whether a name holds a function the learner defined. */
export function definedFunction(context: PythonObjectiveContext, name: string): boolean {
  const value = context.globals[name];
  return isOpaque(value) && value.pyType === 'function';
}

function isPlainObject(value: PyValue | undefined): value is PyObject {
  return (
    typeof value === 'object' && value !== null && !Array.isArray(value) && !('pyType' in value)
  );
}

/* ------------------------------------------------------------------------- *
 * Files
 * ------------------------------------------------------------------------- */

/** Whether a file exists in the sandbox. */
export function wroteFile(context: PythonObjectiveContext, path: string): boolean {
  return context.files.exists(path);
}

/** Whether a file exists and contains this text. */
export function fileContains(context: PythonObjectiveContext, path: string, text: string): boolean {
  if (!context.files.exists(path)) return false;
  try {
    return context.files.read(path).includes(text);
  } catch {
    return false;
  }
}

/** Whether a file exists and is exactly this. */
export function fileIs(context: PythonObjectiveContext, path: string, contents: string): boolean {
  if (!context.files.exists(path)) return false;
  try {
    return context.files.read(path) === contents;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------------- *
 * The exception
 * ------------------------------------------------------------------------- */

/**
 * Whether the submitted code contains a piece of syntax.
 *
 * **The one form-based helper, and it is a last resort.** Use it only when the
 * goal is genuinely about shape rather than result — "write it as a
 * comprehension", "use a `with` block" — where two programs with identical
 * behaviour are not equally correct answers.
 *
 * Everywhere else it is wrong, and it is wrong in the way that is hardest to
 * notice: it passes CI, because the author's own solution matches, and rejects
 * every other correct route a learner might take.
 *
 * Comments and strings are not stripped, so keep the pattern specific.
 */
export function codeUses(context: PythonObjectiveContext, pattern: RegExp): boolean {
  return pattern.test(context.code);
}
