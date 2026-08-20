/**
 * The contract between the engine and everything that reads it.
 *
 * `packages/curriculum` declares `QueryResult` and `QueryEngine` for itself,
 * word for word, and does **not** import this package. That is deliberate: it
 * is the same idea as `ProgressLookup` being an interface rather than a state
 * object, and it means the two packages can be built in either order and a
 * test can hand an objective a fake database.
 *
 * Both sides are therefore structural, and the shapes below must stay
 * identical to the ones in `curriculum`. Widening a field here would compile
 * and then fail to assign at the one place it matters.
 */

/** Everything SQLite can hand back in a cell. */
export type SqlValue = number | string | Uint8Array | null;

export interface QueryResult {
  columns: string[];
  rows: unknown[][];
  /** Rows changed by INSERT, UPDATE or DELETE. */
  changes: number;
  /** The database's own message, verbatim, or null when the query succeeded. */
  error: string | null;
}

/** The little a SQL objective needs from a database. */
export interface QueryEngine {
  exec: (sql: string) => QueryResult;
}

/**
 * One column, as the database itself describes it.
 *
 * Read from SQLite rather than authored anywhere, so it cannot drift from the
 * fixture and it works just as well for a table a learner creates in Chapter 8.
 */
export interface ColumnSchema {
  name: string;
  /** The type as written in the `CREATE TABLE`, e.g. `TEXT` or `INTEGER`. */
  type: string;
  /**
   * Whether this column may hold `NULL`.
   *
   * Worth surfacing rather than leaving to be discovered: it is exactly the
   * fact Chapter 2's `NULL` lesson turns on, and the one that decides whether
   * a join in Chapter 4 needs to be a `LEFT JOIN`.
   */
  nullable: boolean;
  primaryKey: boolean;
  /** `table.column` this column points at, where the schema declares one. */
  references?: string;
}

export interface TableSchema {
  name: string;
  columns: ColumnSchema[];
}

/**
 * How to find the WebAssembly build.
 *
 * Node resolves it from disk on its own and needs neither field. A browser
 * cannot, so the app serves `sql-wasm.wasm` and points `locateFile` at it, or
 * fetches the bytes itself and passes them as `wasmBinary`.
 */
export interface VsqlInitOptions {
  /** Maps a file name the module asks for onto a URL it can be fetched from. */
  locateFile?: (file: string) => string;
  /** The already-fetched contents of `sql-wasm.wasm`. */
  wasmBinary?: ArrayBuffer;
}
