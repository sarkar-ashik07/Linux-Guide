/**
 * What `schema()` promises.
 *
 * The console shows this to a learner on every screen, so it has to describe
 * the database that is actually there. Anything hand-written would be a second
 * copy of the fixture, free to drift from it — which is the same argument that
 * keeps lesson transcripts pasted from real runs.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { createEmptyDatabase, createLabDatabase, initVsql } from '../src/index';
import type { TableSchema } from '../src/index';

beforeAll(async () => {
  await initVsql();
});

const tableNamed = (schema: TableSchema[], name: string): TableSchema => {
  const table = schema.find((candidate) => candidate.name === name);
  if (!table) throw new Error(`no table named ${name}`);
  return table;
};

describe('the shape it reports', () => {
  it('lists every table in the course fixture, in alphabetical order', () => {
    const names = createLabDatabase()
      .schema()
      .map((table) => table.name);

    expect(names).toEqual([
      'agents',
      'customers',
      'events',
      'invoices',
      'plans',
      'subscriptions',
      'ticket_messages',
      'tickets',
    ]);
  });

  it('hides SQLite’s own bookkeeping tables', () => {
    const names = createLabDatabase()
      .schema()
      .map((table) => table.name);
    expect(names.every((name) => !name.startsWith('sqlite_'))).toBe(true);
  });

  it('names the columns of a table in the order they were declared', () => {
    const customers = tableNamed(createLabDatabase().schema(), 'customers');
    expect(customers.columns.map((column) => column.name)).toEqual([
      'id',
      'company',
      'country',
      'signup_date',
      'status',
    ]);
  });

  it('reports the declared type of a column', () => {
    const plans = tableNamed(createLabDatabase().schema(), 'plans');
    const price = plans.columns.find((column) => column.name === 'monthly_price');
    expect(price?.type).toBe('REAL');
  });

  it('marks the primary key', () => {
    const agents = tableNamed(createLabDatabase().schema(), 'agents');
    expect(
      agents.columns.filter((column) => column.primaryKey).map((column) => column.name),
    ).toEqual(['id']);
  });
});

describe('which columns may be empty', () => {
  /*
   * The reason the panel exists at all. Chapter 2's `NULL` lesson turns on
   * exactly this fact, and Chapter 4 decides between `JOIN` and `LEFT JOIN` on
   * it — so getting it backwards would mislead on both.
   */
  it('reports a nullable column as nullable', () => {
    const subscriptions = tableNamed(createLabDatabase().schema(), 'subscriptions');
    const cancelled = subscriptions.columns.find((column) => column.name === 'cancelled_at');
    expect(cancelled?.nullable).toBe(true);
  });

  it('reports a NOT NULL column as not nullable', () => {
    const tickets = tableNamed(createLabDatabase().schema(), 'tickets');
    const priority = tickets.columns.find((column) => column.name === 'priority');
    expect(priority?.nullable).toBe(false);
  });

  /*
   * SQLite reports `notnull = 0` for an `INTEGER PRIMARY KEY`, because the
   * column is an alias for the rowid and an inserted `NULL` becomes the next
   * number. Passing that straight through would tell a learner `id` may be
   * empty, which the very next query would contradict.
   */
  it('never calls a primary key nullable, whatever the pragma says', () => {
    for (const table of createLabDatabase().schema()) {
      for (const column of table.columns) {
        if (!column.primaryKey) continue;
        expect(column.nullable, `${table.name}.${column.name}`).toBe(false);
      }
    }
  });

  it('agrees with what the database actually holds', () => {
    // The strongest form of the check: every column the schema calls
    // not-nullable really does hold a value in every row.
    const db = createLabDatabase();

    for (const table of db.schema()) {
      for (const column of table.columns) {
        if (column.nullable) continue;
        const result = db.exec(
          `SELECT count(*) FROM "${table.name}" WHERE "${column.name}" IS NULL`,
        );
        expect(result.rows[0]?.[0], `${table.name}.${column.name} claims NOT NULL`).toBe(0);
      }
    }
  });
});

describe('how tables relate', () => {
  it('reports the table and column a foreign key points at', () => {
    const tickets = tableNamed(createLabDatabase().schema(), 'tickets');
    const customer = tickets.columns.find((column) => column.name === 'customer_id');
    expect(customer?.references).toBe('customers.id');
  });

  it('leaves references off a column that has none', () => {
    const tickets = tableNamed(createLabDatabase().schema(), 'tickets');
    const subject = tickets.columns.find((column) => column.name === 'subject');
    expect(subject?.references).toBeUndefined();
  });
});

describe('a database the learner built', () => {
  /*
   * Chapter 8 lesson 5 creates a table from nothing. Reading the schema from
   * the live database rather than from an authored list is what makes it show
   * up without anything being edited.
   */
  it('describes a table created after the database was made', () => {
    const db = createEmptyDatabase();
    expect(db.schema()).toEqual([]);

    db.exec('CREATE TABLE notes (id INTEGER PRIMARY KEY, body TEXT NOT NULL, due TEXT)');
    const schema = db.schema();

    expect(schema.map((table) => table.name)).toEqual(['notes']);
    expect(schema[0]?.columns.map((column) => [column.name, column.nullable])).toEqual([
      ['id', false],
      ['body', false],
      ['due', true],
    ]);
  });
});

describe('what it deliberately does not say', () => {
  /*
   * Structure is free and data is earned. Several exam goals ask how many rows
   * a table holds, and a panel that answered that would hand it over.
   */
  it('carries structure and nothing else', () => {
    const allowedOnColumn = ['name', 'type', 'nullable', 'primaryKey', 'references'];

    for (const table of createLabDatabase().schema()) {
      expect(Object.keys(table).sort()).toEqual(['columns', 'name']);
      for (const column of table.columns) {
        expect(Object.keys(column).every((key) => allowedOnColumn.includes(key))).toBe(true);
      }
    }
  });
});
