/**
 * What `exec` promises: no throwing on a bad query, SQLite's own words when one
 * fails, and a fresh database every time somebody asks for one.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import {
  createEmptyDatabase,
  createLabDatabase,
  createScratchDatabase,
  initVsql,
} from '../src/index';

beforeAll(async () => {
  await initVsql();
});

describe('a query that works', () => {
  it('returns columns and rows', () => {
    const db = createLabDatabase();
    const result = db.exec('SELECT id, name FROM plans ORDER BY id');
    expect(result.columns).toEqual(['id', 'name']);
    expect(result.rows).toEqual([
      [1, 'Free'],
      [2, 'Starter'],
      [3, 'Pro'],
      [4, 'Enterprise'],
    ]);
    expect(result.error).toBeNull();
    expect(result.changes).toBe(0);
    db.close();
  });

  it('keeps the column headings when no row matches', () => {
    // sql.js's own `exec` reports nothing at all for an empty result set. A
    // learner filtering everything away still needs to see what they asked for,
    // so this package prepares the statement and reads its columns instead.
    const db = createLabDatabase();
    const result = db.exec("SELECT company, country FROM customers WHERE country = 'Atlantis'");
    expect(result.columns).toEqual(['company', 'country']);
    expect(result.rows).toEqual([]);
    expect(result.error).toBeNull();
    db.close();
  });

  it('honours a column alias', () => {
    const db = createLabDatabase();
    expect(db.exec('SELECT count(*) AS how_many FROM agents').columns).toEqual(['how_many']);
    db.close();
  });

  it('reports the last result set when several statements are submitted', () => {
    const db = createLabDatabase();
    const result = db.exec('SELECT 1 AS first; SELECT 2 AS second;');
    expect(result.columns).toEqual(['second']);
    expect(result.rows).toEqual([[2]]);
    db.close();
  });
});

describe('a query that fails', () => {
  it('does not throw', () => {
    const db = createLabDatabase();
    expect(() => db.exec('SELECT naem FROM customers')).not.toThrow();
    db.close();
  });

  it("returns SQLite's own message, unchanged", () => {
    // Chapter 1 lesson 5 teaches reading these exact strings. Rewording one is
    // the same class of mistake as inventing a terminal transcript.
    const db = createLabDatabase();
    expect(db.exec('SELECT naem FROM customers').error).toBe('no such column: naem');
    expect(db.exec('SELECT * FROM custmers').error).toBe('no such table: custmers');
    expect(db.exec('SELCT 1').error).toBe('near "SELCT": syntax error');
    expect(db.exec('SELECT * FROM customers WHERE').error).toBe(
      'incomplete input',
    );
    db.close();
  });

  it('reports a constraint failure the same way', () => {
    const db = createScratchDatabase();
    expect(db.exec('INSERT INTO plans (id, name, monthly_price) VALUES (1, \'Free\', 0)').error).toBe(
      'UNIQUE constraint failed: plans.id',
    );
    db.close();
  });

  it('comes back with no columns and no rows', () => {
    const db = createLabDatabase();
    const result = db.exec('SELECT naem FROM customers');
    expect(result.columns).toEqual([]);
    expect(result.rows).toEqual([]);
    db.close();
  });

  it('leaves the database usable', () => {
    const db = createLabDatabase();
    db.exec('SELECT nope FROM customers');
    expect(db.exec('SELECT count(*) FROM customers').rows).toEqual([[400]]);
    db.close();
  });
});

describe('changes', () => {
  it('counts the rows an INSERT added', () => {
    const db = createScratchDatabase();
    const result = db.exec(
      "INSERT INTO agents (name, team, hired_at) VALUES ('New Hire', 'Billing', '2026-07-01')",
    );
    expect(result.changes).toBe(1);
    expect(result.error).toBeNull();
    db.close();
  });

  it('counts the rows an UPDATE touched', () => {
    const db = createScratchDatabase();
    expect(db.exec("UPDATE plans SET name = upper(name)").changes).toBe(4);
    db.close();
  });

  it('counts the rows a DELETE removed', () => {
    const db = createScratchDatabase();
    expect(db.exec("DELETE FROM customers WHERE status = 'trial'").changes).toBe(5);
    db.close();
  });

  it('is zero for a SELECT that follows a change', () => {
    // sqlite3_changes would still be describing the INSERT here, which is why
    // this package reads the running total before and after instead.
    const db = createScratchDatabase();
    db.exec("INSERT INTO agents (name, team, hired_at) VALUES ('X', 'Billing', '2026-07-01')");
    expect(db.exec('SELECT count(*) FROM agents').changes).toBe(0);
    db.close();
  });
});

describe('isolation', () => {
  it('gives every caller a database of its own', () => {
    const first = createLabDatabase();
    const second = createLabDatabase();
    first.exec('DELETE FROM customers');
    expect(first.exec('SELECT count(*) FROM customers').rows).toEqual([[0]]);
    expect(second.exec('SELECT count(*) FROM customers').rows).toEqual([[400]]);
    first.close();
    second.close();
  });

  it('does not let a scratch database reach the next one', () => {
    // This is the Chapter 8 guarantee: nothing a learner destroys there may be
    // missing from a later chapter.
    const scratch = createScratchDatabase();
    scratch.exec('DROP TABLE tickets');
    scratch.close();

    const later = createLabDatabase();
    expect(later.exec('SELECT count(*) FROM tickets').rows).toEqual([[900]]);
    later.close();
  });

  it('forks a database at the state it had reached', () => {
    const db = createScratchDatabase();
    db.exec("DELETE FROM plans WHERE name = 'Free'");
    const fork = db.fork();
    fork.exec("DELETE FROM plans WHERE name = 'Starter'");

    expect(db.exec('SELECT count(*) FROM plans').rows).toEqual([[3]]);
    expect(fork.exec('SELECT count(*) FROM plans').rows).toEqual([[2]]);
    db.close();
    fork.close();
  });
});

describe('an empty database', () => {
  it('has no tables', () => {
    const db = createEmptyDatabase();
    expect(db.exec("SELECT name FROM sqlite_master WHERE type = 'table'").rows).toEqual([]);
    db.close();
  });

  it('can have one made', () => {
    const db = createEmptyDatabase();
    expect(db.exec('CREATE TABLE notes (id INTEGER PRIMARY KEY, body TEXT)').error).toBeNull();
    expect(db.exec("INSERT INTO notes (body) VALUES ('first')").changes).toBe(1);
    db.close();
  });
});

describe('a closed database', () => {
  it('throws, because that is an author mistake and not a learner one', () => {
    const db = createLabDatabase();
    db.close();
    expect(() => db.exec('SELECT 1')).toThrow(/closed/i);
  });

  it('can be closed twice without complaint', () => {
    const db = createLabDatabase();
    db.close();
    expect(() => {
      db.close();
    }).not.toThrow();
  });
});
