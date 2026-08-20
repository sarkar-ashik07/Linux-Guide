/**
 * Predicates for SQL objectives.
 *
 * The sibling of `checks.ts`, and it obeys the same rule: objectives assert on
 * **state and results**, never on the text the learner typed. Matching a query
 * string teaches copying. Matching the answer teaches SQL, and it lets someone
 * reach the goal by a route the author never thought of — a subquery where the
 * author wrote a join, `IN` where the author wrote `OR`, columns in a different
 * order. All of those are right answers.
 *
 * There is exactly one form-based helper at the bottom of this file, for the
 * rare goal that really is about shape ("write it as a CTE"), and it is
 * documented as the exception it is.
 *
 * Every helper swallows database errors and returns false, so a check can be
 * written without defensive try/catch at every call site.
 */

import type { QueryEngine, QueryResult, SqlObjectiveContext } from './types';

/** One row of a result, keyed by column name. */
export type QueryRow = Record<string, unknown>;

// ---------------------------------------------------------------------------
// Comparing values
// ---------------------------------------------------------------------------

/**
 * Puts a value into the one form the comparisons use.
 *
 * A database has no boolean and no `undefined`, and a large integer may arrive
 * as a `bigint`. Normalising here means an author can write `{ active: true }`
 * or `{ paid: 1 }` and mean the same thing, which is what they expect.
 */
function normalizeValue(value: unknown): unknown {
  if (value === undefined || value === null) return null;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'bigint') return Number(value);
  return value;
}

/**
 * Whether two values from a result are the same.
 *
 * Deliberately not loose: `'10'` is not `10`, because the whole point of the
 * types lesson is that a database agrees.
 */
export function sameValue(actual: unknown, expected: unknown): boolean {
  return Object.is(normalizeValue(actual), normalizeValue(expected));
}

/**
 * The same, with room for floating point.
 *
 * `AVG` and division produce values no author can type exactly, so a goal about
 * an average states a tolerance rather than pretending to know the last digit.
 */
export function nearly(actual: unknown, expected: number, tolerance = 0.005): boolean {
  const value = normalizeValue(actual);
  return typeof value === 'number' && Math.abs(value - expected) <= tolerance;
}

function normalizeColumn(name: string): string {
  return name.trim().toLowerCase();
}

// ---------------------------------------------------------------------------
// Reading a result
// ---------------------------------------------------------------------------

/** A result as records, so a check never has to know which column came first. */
export function toRows(result: QueryResult): QueryRow[] {
  return result.rows.map((row) => {
    const record: QueryRow = {};
    result.columns.forEach((column, index) => {
      record[column] = row[index];
    });
    return record;
  });
}

/** Every value in one column, in the order the rows came back. */
export function valuesOf(result: QueryResult, column: string): unknown[] {
  const index = result.columns.findIndex(
    (name) => normalizeColumn(name) === normalizeColumn(column),
  );
  if (index === -1) return [];
  return result.rows.map((row) => row[index]);
}

export function succeeded(result: QueryResult): boolean {
  return result.error === null;
}

export function failed(result: QueryResult): boolean {
  return result.error !== null;
}

/**
 * Whether the database's own message mentions something.
 *
 * For the lesson whose goal is to *provoke* an error and read it. The message
 * is the engine's, verbatim, so a goal may quote a fragment of it — but quote a
 * short one, because a message is not a promise.
 */
export function errorMentions(result: QueryResult, needle: string): boolean {
  return (result.error ?? '').toLowerCase().includes(needle.toLowerCase());
}

export function rowCountIs(result: QueryResult, expected: number): boolean {
  return succeeded(result) && result.rows.length === expected;
}

export function hasNoRows(result: QueryResult): boolean {
  return rowCountIs(result, 0);
}

/** Whether these columns are all present, whatever order they came in. */
export function hasColumns(result: QueryResult, names: readonly string[]): boolean {
  const present = new Set(result.columns.map(normalizeColumn));
  return names.every((name) => present.has(normalizeColumn(name)));
}

/** Whether these are exactly the columns, in any order. */
export function columnsAre(result: QueryResult, names: readonly string[]): boolean {
  return result.columns.length === names.length && hasColumns(result, names);
}

/**
 * Whether these are exactly the columns, in this order.
 *
 * Only for a goal that is genuinely about order — "list the name before the
 * country". Most goals should use {@link columnsAre}, because `SELECT` order is
 * the learner's business.
 */
export function columnsAreInOrder(result: QueryResult, names: readonly string[]): boolean {
  return (
    result.columns.length === names.length &&
    result.columns.every(
      (column, index) => normalizeColumn(column) === normalizeColumn(names[index] ?? ''),
    )
  );
}

/** Whether one row matches every field named in `expected`. Extra columns are fine. */
function rowMatches(row: QueryRow, expected: QueryRow): boolean {
  const byColumn = new Map(
    Object.entries(row).map(([name, value]) => [normalizeColumn(name), value]),
  );
  return Object.entries(expected).every(
    ([name, value]) =>
      byColumn.has(normalizeColumn(name)) && sameValue(byColumn.get(normalizeColumn(name)), value),
  );
}

/**
 * Whether some row carries these values, whatever the column order.
 *
 * The workhorse. `hasRow(result, { country: 'Spain', customers: 41 })` is true
 * for `SELECT country, COUNT(*) AS customers` and for the same two columns
 * selected the other way round, which is the point.
 */
export function hasRow(result: QueryResult, expected: QueryRow): boolean {
  return toRows(result).some((row) => rowMatches(row, expected));
}

/** Whether every one of these rows is somewhere in the result. */
export function hasRows(result: QueryResult, expected: readonly QueryRow[]): boolean {
  return expected.every((row) => hasRow(result, row));
}

/**
 * Whether the result is exactly these rows, in any order.
 *
 * Each expected row is matched against a row not already claimed, so duplicates
 * are counted rather than collapsed. Patterns should name enough columns to
 * pick a row out on their own; two half-specified patterns can be matched in
 * the wrong order and one of them then fails.
 */
export function rowsAre(result: QueryResult, expected: readonly QueryRow[]): boolean {
  if (!rowCountIs(result, expected.length)) return false;

  const rows = toRows(result);
  const claimed = new Set<number>();

  return expected.every((pattern) => {
    const index = rows.findIndex((row, at) => !claimed.has(at) && rowMatches(row, pattern));
    if (index === -1) return false;
    claimed.add(index);
    return true;
  });
}

/** Whether the result is exactly these rows, in this order. For `ORDER BY`. */
export function rowsAreInOrder(result: QueryResult, expected: readonly QueryRow[]): boolean {
  if (!rowCountIs(result, expected.length)) return false;
  return toRows(result).every((row, index) => rowMatches(row, expected[index] ?? {}));
}

/**
 * Whether the result is one row of one column holding this value.
 *
 * The shape of every "answer with a number" goal: `COUNT`, `SUM`, `MAX`.
 */
export function answerIs(result: QueryResult, expected: unknown): boolean {
  return (
    rowCountIs(result, 1) && result.columns.length === 1 && sameValue(result.rows[0]?.[0], expected)
  );
}

/**
 * Whether a column came back sorted, without pinning the values.
 *
 * A sorting goal that listed the rows it expects would be checking the data
 * rather than the sort. Nulls are ignored, because where an engine puts them
 * is a dialect difference the course names rather than tests.
 */
export function isSortedBy(
  result: QueryResult,
  column: string,
  direction: 'asc' | 'desc' = 'asc',
): boolean {
  if (failed(result)) return false;

  const values: (string | number)[] = [];
  for (const raw of valuesOf(result, column)) {
    const value = normalizeValue(raw);
    if (value === null) continue;
    // Anything the course can sort is text or a number. A blob is not, and
    // guessing at its order would be a lie about what the database did.
    if (typeof value !== 'string' && typeof value !== 'number') return false;
    values.push(value);
  }

  return values.every((value, index) => {
    if (index === 0) return true;
    const before = values[index - 1] ?? value;
    const [a, b] =
      typeof value === 'number' && typeof before === 'number'
        ? [before, value]
        : [String(before), String(value)];
    return direction === 'asc' ? a <= b : a >= b;
  });
}

/** Rows the statement changed. The check for `INSERT`, `UPDATE` and `DELETE`. */
export function changedRows(result: QueryResult, expected: number): boolean {
  return succeeded(result) && result.changes === expected;
}

// ---------------------------------------------------------------------------
// Reading the database itself
// ---------------------------------------------------------------------------

/** `"orders"` — so a table called `order` or `group` still works. */
function quoteIdentifier(name: string): string {
  return `"${name.replace(/"/g, '""')}"`;
}

/**
 * Runs a statement and hands back the result, or null if the engine threw.
 *
 * A failed query is still a result — it carries `error`. Null means the engine
 * itself could not answer, which a check treats the same as a false.
 */
export function query(db: QueryEngine, sql: string): QueryResult | null {
  try {
    return db.exec(sql);
  } catch {
    return null;
  }
}

/** Whether a table or view of this name is there at all. */
export function tableExists(db: QueryEngine, table: string): boolean {
  const result = query(db, `SELECT * FROM ${quoteIdentifier(table)} LIMIT 0`);
  return result !== null && succeeded(result);
}

/** A whole table as records. Small fixture tables only — it reads every row. */
export function rowsIn(db: QueryEngine, table: string): QueryRow[] {
  const result = query(db, `SELECT * FROM ${quoteIdentifier(table)}`);
  return result === null || failed(result) ? [] : toRows(result);
}

export function columnsIn(db: QueryEngine, table: string): string[] {
  const result = query(db, `SELECT * FROM ${quoteIdentifier(table)} LIMIT 0`);
  return result === null || failed(result) ? [] : result.columns;
}

export function hasColumn(db: QueryEngine, table: string, column: string): boolean {
  return columnsIn(db, table).some((name) => normalizeColumn(name) === normalizeColumn(column));
}

/**
 * Whether the table now holds a row with these values.
 *
 * The state check `INSERT` and `UPDATE` goals are written against — it asks
 * what is in the database, not what the learner typed to put it there. Rows are
 * filtered in JavaScript rather than through a generated `WHERE`, so a value
 * containing a quote cannot change the meaning of the query.
 */
export function tableHasRow(db: QueryEngine, table: string, expected: QueryRow): boolean {
  return rowsIn(db, table).some((row) => rowMatches(row, expected));
}

/** The `DELETE` counterpart: the row is gone, and the table is still readable. */
export function tableLacksRow(db: QueryEngine, table: string, expected: QueryRow): boolean {
  return tableExists(db, table) && !tableHasRow(db, table, expected);
}

export function tableRowCountIs(db: QueryEngine, table: string, expected: number): boolean {
  return tableExists(db, table) && rowsIn(db, table).length === expected;
}

// ---------------------------------------------------------------------------
// Comparing against a reference query
// ---------------------------------------------------------------------------

export interface EquivalenceOptions {
  /**
   * Whether row order has to match too. Off by default: without `ORDER BY` a
   * database makes no promise about order, so requiring one would fail correct
   * answers at random. Turn it on for a goal that is about sorting.
   */
  ordered?: boolean;
  /**
   * How columns are compared. `'names'` — the default — requires the same
   * column names in any order, so a goal may ask for a particular alias.
   * `'position'` compares values left to right and ignores names, for a goal
   * that leaves the naming to the learner.
   */
  matchColumns?: 'names' | 'position';
}

/**
 * Whether the learner's result is the answer a reference query gives.
 *
 * The most useful helper here and the one to reach for first. The reference
 * runs against the learner's own database, so it stays correct after an earlier
 * goal has changed the data, and the comparison is on the answer rather than
 * the route — a join, a subquery and a CTE that all produce the same rows are
 * all accepted, which is what "assert on results" means.
 *
 * Write the reference as the *simplest* query that produces the answer, not as
 * the one the lesson taught.
 */
export function equivalentTo(
  context: SqlObjectiveContext,
  reference: string,
  options: EquivalenceOptions = {},
): boolean {
  const { ordered = false, matchColumns = 'names' } = options;

  if (failed(context.result)) return false;

  const expected = query(context.db, reference);
  if (expected === null || failed(expected)) return false;

  if (matchColumns === 'names') {
    if (!columnsAre(context.result, expected.columns)) return false;
    const rows = toRows(expected);
    return ordered ? rowsAreInOrder(context.result, rows) : rowsAre(context.result, rows);
  }

  if (context.result.columns.length !== expected.columns.length) return false;
  if (context.result.rows.length !== expected.rows.length) return false;

  const sameCells = (a: unknown[], b: unknown[]) =>
    a.length === b.length && a.every((value, index) => sameValue(value, b[index]));

  if (ordered) {
    return expected.rows.every((row, index) => sameCells(context.result.rows[index] ?? [], row));
  }

  const claimed = new Set<number>();
  return expected.rows.every((row) => {
    const index = context.result.rows.findIndex(
      (candidate, at) => !claimed.has(at) && sameCells(candidate, row),
    );
    if (index === -1) return false;
    claimed.add(index);
    return true;
  });
}

// ---------------------------------------------------------------------------
// The statement itself
// ---------------------------------------------------------------------------

/** Whitespace collapsed and the trailing semicolon dropped. */
export function normalizeStatement(statement: string): string {
  return statement.trim().replace(/\s+/g, ' ').replace(/;$/, '').trim();
}

/**
 * The statement with comments and string literals removed.
 *
 * `WHERE company = 'Join Ventures'` does not contain a join, and a goal that
 * thought it did would be unfailable in one direction and unpassable in the
 * other.
 */
function withoutLiterals(statement: string): string {
  return statement
    .replace(/--[^\n]*/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/'(?:[^']|'')*'/g, "''")
    .replace(/"(?:[^"]|"")*"/g, '""');
}

/**
 * Whether the statement uses a particular piece of SQL.
 *
 * The exception to everything at the top of this file, and it earns its place
 * in one situation only: a goal whose subject **is** the form. "Write it with a
 * CTE" cannot be checked from the rows, because the nested version returns the
 * same rows — that is the whole reason the lesson prefers one.
 *
 * Never use it as a shortcut for checking an answer. Pair it with a result
 * check, so the learner still has to be right as well as tidy. Multi-word
 * keywords such as `LEFT JOIN` or `GROUP BY` match across any whitespace.
 */
export function usesKeyword(statement: string, keyword: string): boolean {
  const words = keyword
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (words.length === 0) return false;
  return new RegExp(`\\b${words.join('\\s+')}\\b`, 'i').test(withoutLiterals(statement));
}

/**
 * Matches the statement the learner submitted, for the rare goal about form.
 *
 * The direct counterpart of `commandMatches` in `checks.ts`, and it carries the
 * same warning: prefer a check on the rows. Whitespace is normalised first.
 */
export function statementMatches(statement: string, pattern: RegExp): boolean {
  return pattern.test(normalizeStatement(statement));
}

/**
 * Builds a drill `accept` pattern from the query it should accept.
 *
 * Drill matching is deliberately case-sensitive: in the Linux course `ls -a`
 * and `ls -A` are different commands, and a matcher that shrugged at the
 * difference would teach something to unlearn. SQL is the other way round —
 * `select` and `SELECT` are the same keyword, and `from` is not a mistake. A
 * drill that marked lowercase wrong would be the same class of lie in reverse.
 *
 * So case-insensitivity is asked for per pattern rather than switched on for
 * everything. The returned source is anchored, tolerates any run of whitespace
 * between words, and allows the optional trailing semicolon that half of every
 * SQL tutorial writes and the other half does not.
 */
export function sqlPattern(query: string): string {
  const body = query
    .trim()
    .split(/\s+/)
    .map((word) =>
      word
        // Escaped first: `*`, `(`, `)` and `.` are all common in SQL and all
        // mean something else to a regular expression.
        .replace(/[.*+?^${}()|[\]\\/-]/g, String.raw`\$&`)
        // Then every letter becomes a two-case class, which is what makes
        // `select` and `SELECT` the same answer.
        .replace(/[a-z]/gi, (letter) => `[${letter.toUpperCase()}${letter.toLowerCase()}]`),
    )
    .join(String.raw`\s+`);

  return `^${body};?$`;
}
