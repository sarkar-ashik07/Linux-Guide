/**
 * Loading the engine, and running statements against it.
 *
 * Everything asynchronous in this package lives in `initVsql`. Nothing after it
 * returns a promise, because `Objective.check` in the curriculum is synchronous
 * and has to stay that way for both courses.
 */

import initSqlJs, { type Database as SqlJsDatabase, type SqlJsStatic } from 'sql.js';
import type { ColumnSchema, QueryEngine, QueryResult, TableSchema, VsqlInitOptions } from './types';

/** The loaded WebAssembly module, or null before `initVsql` has resolved. */
let engine: SqlJsStatic | null = null;

/** The in-flight load, so overlapping callers share one download. */
let loading: Promise<void> | null = null;

/**
 * The fixture, already executed and serialised.
 *
 * Restoring a database from these bytes is a memcpy and a page-header read;
 * replaying twelve thousand `INSERT` statements is not. Building it during
 * `initVsql` keeps the cost inside the one call that was allowed to be slow.
 */
let template: Uint8Array | null = null;

const NOT_READY =
  'vsql is not ready. Call `await initVsql()` once at start-up, then create databases synchronously. ' +
  'Loading the SQLite WebAssembly module is the only asynchronous step in this package.';

const CLOSED = 'This database is closed. Create another with createLabDatabase() or fork().';

/**
 * Loads SQLite and builds the fixture. Idempotent, and safe to call repeatedly:
 * every call after the first returns the same promise and does no work.
 *
 * Options are read on the first call only. A second call cannot relocate a
 * module that is already in memory, and pretending otherwise would hide the
 * ordering bug rather than fix it.
 */
export function initVsql(options: VsqlInitOptions = {}): Promise<void> {
  loading ??= load(options);
  return loading;
}

/** Whether `createLabDatabase` can be called yet. */
export function isVsqlReady(): boolean {
  return engine !== null;
}

async function load(options: VsqlInitOptions): Promise<void> {
  // `exactOptionalPropertyTypes` means an explicit `undefined` is not the same
  // as an absent key, and Emscripten reads the key rather than its value.
  const config: { locateFile?: (file: string) => string; wasmBinary?: ArrayBuffer } = {};
  if (options.locateFile) config.locateFile = options.locateFile;
  if (options.wasmBinary) config.wasmBinary = options.wasmBinary;

  const loaded = await initSqlJs(config);
  const { FIXTURE_SQL } = await import('./fixtures/data');

  const seeded = new loaded.Database();
  try {
    seeded.run(FIXTURE_SQL);
    template = seeded.export();
  } finally {
    seeded.close();
  }
  engine = loaded;
}

/**
 * A single SQLite database, and the only thing in this package a lesson talks
 * to.
 *
 * The split between the two ways this class reports trouble is the whole point
 * of it. A query the learner got wrong comes back as a `QueryResult` carrying
 * SQLite's own message — Chapter 1 lesson 5 teaches reading those, so they are
 * passed through untouched. A mistake the *author* made, such as using a
 * database after closing it, throws.
 */
export class Database implements QueryEngine {
  readonly #db: SqlJsDatabase;
  #closed = false;

  constructor(db: SqlJsDatabase) {
    this.#db = db;
  }

  /**
   * Runs one or more statements and reports what came back.
   *
   * A failing query does not throw. It returns a result whose `error` is
   * SQLite's message, exactly as SQLite wrote it.
   *
   * Where several statements are submitted at once, `columns` and `rows`
   * describe the last one that returned a result set, and `changes` covers all
   * of them. That mirrors what a `sqlite3` prompt shows for the same input.
   */
  exec(sql: string): QueryResult {
    if (this.#closed) throw new Error(CLOSED);

    const before = this.#totalChanges();
    let columns: string[] = [];
    let rows: unknown[][] = [];

    try {
      for (const statement of this.#db.iterateStatements(sql)) {
        // Column names are known once a statement is prepared, so an empty
        // result set still reports its headings. `db.exec` cannot do this: it
        // only builds a result once a first row exists.
        const names = statement.getColumnNames();
        const collected: unknown[][] = [];
        while (statement.step()) collected.push(statement.get());
        if (names.length === 0) continue;
        columns = names;
        rows = collected;
      }
    } catch (error) {
      return {
        columns: [],
        rows: [],
        changes: this.#totalChanges() - before,
        error: messageOf(error),
      };
    }

    return { columns, rows, changes: this.#totalChanges() - before, error: null };
  }

  /**
   * The tables and columns this database holds, as the database describes them.
   *
   * Read through `sqlite_master` and the table pragmas rather than authored
   * anywhere, so it can never disagree with the fixture and it describes a
   * table a learner just created as readily as one that shipped.
   *
   * Structure only. Row counts are deliberately absent: how many customers
   * there are is a question a query should answer, and several exam goals ask
   * exactly that.
   */
  schema(): TableSchema[] {
    if (this.#closed) throw new Error(CLOSED);

    const tables = this.exec(
      "SELECT name FROM sqlite_master WHERE type = 'table' " +
        "AND name NOT LIKE 'sqlite_%' ORDER BY name",
    );

    return tables.rows.map((row) => {
      const name = cellText(row[0]);
      // The name came out of `sqlite_master`, so it is a real identifier; the
      // quotes are what let it hold a space or a reserved word.
      const quoted = `"${name.replace(/"/g, '""')}"`;

      const foreignKeys = new Map<string, string>();
      for (const key of this.exec(`PRAGMA foreign_key_list(${quoted})`).rows) {
        // id, seq, table, from, to — where `to` is null when the reference is
        // to the target's primary key rather than to a named column.
        const target = cellText(key[2]);
        const from = cellText(key[3]);
        const to = key[4] === null ? 'id' : cellText(key[4]);
        foreignKeys.set(from, `${target}.${to}`);
      }

      // cid, name, type, notnull, dflt_value, pk
      const columns: ColumnSchema[] = this.exec(`PRAGMA table_info(${quoted})`).rows.map(
        (column) => {
          const key = cellText(column[1]);
          const reference = foreignKeys.get(key);
          const primaryKey = Number(column[5]) > 0;

          /*
           * A primary key is reported as not-nullable, whatever the pragma
           * says.
           *
           * SQLite reports `notnull = 0` for an `INTEGER PRIMARY KEY`, because
           * that column is an alias for the rowid and an inserted `NULL` is
           * replaced by the next number. The column therefore never holds one.
           * Showing a learner that `id` may be empty would be a fact they had
           * to unlearn the moment they queried it.
           */
          return {
            name: key,
            type: cellText(column[2]),
            nullable: !primaryKey && Number(column[3]) === 0,
            primaryKey,
            ...(reference === undefined ? {} : { references: reference }),
          };
        },
      );

      return { name, columns };
    });
  }

  /**
   * A copy of this database as it stands now, sharing nothing with it.
   *
   * Chapter 8 changes data, and no lab there may leave a mark on a later
   * chapter. Copying is a serialise and a restore, which is thousandths of a
   * second — cheap enough to do on every attempt.
   */
  fork(): Database {
    if (this.#closed) throw new Error(CLOSED);
    if (!engine) throw new Error(NOT_READY);
    return new Database(new engine.Database(this.#db.export()));
  }

  /** The database file, as bytes. */
  export(): Uint8Array {
    if (this.#closed) throw new Error(CLOSED);
    return this.#db.export();
  }

  /** Frees the memory. Nothing may be run afterwards. */
  close(): void {
    if (this.#closed) return;
    this.#db.close();
    this.#closed = true;
  }

  /**
   * SQLite's own running total of changed rows, used as a before-and-after
   * pair. `sqlite3_changes` would report the most recent statement only, and so
   * would still be describing an `INSERT` after a later `SELECT` had run.
   */
  #totalChanges(): number {
    const [result] = this.#db.exec('SELECT total_changes()');
    const value = result?.values[0]?.[0];
    return typeof value === 'number' ? value : 0;
  }
}

/**
 * The course database, loaded fresh.
 *
 * Synchronous by design. Every caller gets its own copy, so nothing one lesson
 * does can be seen by another.
 */
export function createLabDatabase(): Database {
  if (!engine || !template) throw new Error(NOT_READY);
  return new Database(new engine.Database(template));
}

/**
 * The same data, for labs that are meant to change it.
 *
 * Identical to `createLabDatabase` in what it contains, and named apart so that
 * a Chapter 8 lab says out loud which database it expects to damage.
 */
export function createScratchDatabase(): Database {
  return createLabDatabase();
}

/**
 * An empty database, with no tables at all.
 *
 * Chapter 8 lesson 5 builds a table from nothing, and doing that beside the
 * course fixture would leave the learner unsure which tables were theirs.
 */
export function createEmptyDatabase(): Database {
  if (!engine) throw new Error(NOT_READY);
  return new Database(new engine.Database());
}

/**
 * Whatever was thrown, as text.
 *
 * SQLite errors arrive as `Error`s carrying `sqlite3_errmsg` verbatim, which is
 * the string a lesson teaches learners to read. sql.js raises a bare string for
 * its own failures, such as using a closed handle.
 */
function messageOf(error: unknown): string {
  if (typeof error === 'string' && error !== '') return error;
  if (error instanceof Error && error.message !== '') return error.message;
  return 'unknown database error';
}

/**
 * One cell of a pragma result, as text.
 *
 * The pragmas return only strings, numbers and nulls, so the branches below are
 * the whole set rather than a guess with a fallback.
 */
function cellText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return value.toString();
  return '';
}

/** Lets the tests start from nothing. Not part of the public surface. */
export function resetVsqlForTesting(): void {
  engine = null;
  loading = null;
  template = null;
}
