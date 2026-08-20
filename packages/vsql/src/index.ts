/**
 * @linuxguide/vsql — real SQLite, in the browser and in Node.
 *
 * This package does not implement SQL. It wraps SQLite compiled to
 * WebAssembly, so the thing answering a learner's query is the database itself.
 * `vsh` has to earn "the emulator never lies" with declared flags and a
 * fail-closed parser; there is no gap here to close, because there is no second
 * implementation to disagree with.
 *
 * Loading the module is asynchronous and everything after it is synchronous —
 * `Objective.check` in the curriculum is synchronous and must stay that way.
 *
 * @example
 * await initVsql();
 * const db = createLabDatabase();
 * db.exec('SELECT company FROM customers LIMIT 1').rows; // [['Everline Logistics']]
 */

export {
  Database,
  createEmptyDatabase,
  createLabDatabase,
  createScratchDatabase,
  initVsql,
  isVsqlReady,
} from './engine';
export type {
  ColumnSchema,
  QueryEngine,
  QueryResult,
  SqlValue,
  TableSchema,
  VsqlInitOptions,
} from './types';
