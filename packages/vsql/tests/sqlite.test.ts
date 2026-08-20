/**
 * What this SQLite can actually do.
 *
 * The course plan assumes CTEs in Chapter 6 and window functions in Chapter 7,
 * and neither assumption is worth anything until something runs them. Every
 * result below was read off the engine rather than written from memory, which
 * is the same rule `vsh` transcripts live under.
 *
 * These tests also pin the dialect. Chapter 5 lesson 3 and Chapter 10 lesson 3
 * are about what does and does not travel between SQLite, Postgres and MySQL,
 * and a `note` block claiming a behaviour needs the behaviour to be true here.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { createLabDatabase, initVsql, type Database } from '../src/index';

let db: Database;

beforeAll(async () => {
  await initVsql();
  db = createLabDatabase();
});

/** The rows a query returned, with the error surfaced if there was one. */
function rows(sql: string): unknown[][] {
  const result = db.exec(sql);
  expect(result.error).toBeNull();
  return result.rows;
}

function value(sql: string): unknown {
  return rows(sql)[0]?.[0];
}

describe('the engine', () => {
  it('is the SQLite version sql.js ships', () => {
    // Pinned on purpose. A dependency bump that moves this changes what the
    // course is teaching, and Chapter 10 lesson 3 names the engine out loud.
    expect(value('SELECT sqlite_version()')).toBe('3.49.1');
  });

  it('is new enough for everything the programme plans to use', () => {
    // RIGHT JOIN arrived in 3.39, window functions in 3.25, CTEs in 3.8.3.
    const [major, minor] = String(value('SELECT sqlite_version()')).split('.').map(Number) as [
      number,
      number,
    ];
    expect(major).toBeGreaterThanOrEqual(3);
    expect(major > 3 || minor >= 39).toBe(true);
  });
});

describe('common table expressions, which Chapter 6 is built on', () => {
  it('names a stage with WITH', () => {
    expect(
      value(
        'WITH paid AS (SELECT * FROM invoices WHERE paid_at IS NOT NULL) SELECT count(*) FROM paid',
      ),
    ).toBe(2_034);
  });

  it('chains one stage into the next', () => {
    expect(
      rows('WITH a AS (SELECT 1 AS n), b AS (SELECT n + 1 AS n FROM a) SELECT a.n, b.n FROM a, b'),
    ).toEqual([[1, 2]]);
  });

  it('recurses, which is how a date spine gets built', () => {
    expect(
      rows(
        'WITH RECURSIVE months(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM months WHERE n < 12) ' +
          'SELECT count(*), sum(n) FROM months',
      ),
    ).toEqual([[12, 78]]);
  });
});

describe('window functions, which Chapter 7 is built on', () => {
  it('keeps every row with OVER ()', () => {
    expect(value('SELECT count(*) OVER () FROM plans LIMIT 1')).toBe(4);
  });

  it('numbers rows in an order of its own', () => {
    expect(rows('SELECT name, row_number() OVER (ORDER BY monthly_price DESC) FROM plans')).toEqual(
      [
        ['Enterprise', 1],
        ['Pro', 2],
        ['Starter', 3],
        ['Free', 4],
      ],
    );
  });

  it('separates RANK from DENSE_RANK on tied values', () => {
    // 900 tickets over four priorities: the last rank is a long way past four,
    // and the last dense rank is exactly four. That gap is the lesson.
    expect(
      rows(
        'SELECT rank() OVER (ORDER BY priority), dense_rank() OVER (ORDER BY priority) ' +
          'FROM tickets ORDER BY 1 DESC LIMIT 1',
      ),
    ).toEqual([[819, 4]]);
  });

  it('looks at the row before and the row after', () => {
    expect(
      rows(
        'SELECT name, lag(monthly_price) OVER (ORDER BY id), lead(monthly_price) OVER (ORDER BY id) FROM plans',
      ),
    ).toEqual([
      ['Free', null, 19],
      ['Starter', 0, 49],
      ['Pro', 19, 199],
      ['Enterprise', 49, null],
    ]);
  });

  it('runs a total forward with an explicit frame', () => {
    expect(
      rows(
        'SELECT name, sum(monthly_price) OVER (ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) FROM plans',
      ),
    ).toEqual([
      ['Free', 0],
      ['Starter', 19],
      ['Pro', 68],
      ['Enterprise', 267],
    ]);
  });

  it('averages over a moving frame', () => {
    expect(
      rows(
        'SELECT name, round(avg(monthly_price) OVER (ORDER BY id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW), 2) FROM plans',
      ),
    ).toEqual([
      ['Free', 0],
      ['Starter', 9.5],
      ['Pro', 34],
      ['Enterprise', 124],
    ]);
  });

  it('supports a named WINDOW clause', () => {
    expect(
      rows('SELECT name, sum(monthly_price) OVER w FROM plans WINDOW w AS (ORDER BY id)'),
    ).toEqual([
      ['Free', 0],
      ['Starter', 19],
      ['Pro', 68],
      ['Enterprise', 267],
    ]);
  });

  it('supports NTILE and FILTER', () => {
    expect(rows('SELECT ntile(2) OVER (ORDER BY id) FROM plans')).toEqual([[1], [1], [2], [2]]);
    expect(
      rows("SELECT count(*) FILTER (WHERE priority = 'urgent'), count(*) FROM tickets"),
    ).toEqual([[82, 900]]);
  });

  it('answers the top-N-per-group question Chapter 7 lesson 5 ends on', () => {
    expect(
      rows(
        'WITH ranked AS (SELECT team, name, row_number() OVER (PARTITION BY team ORDER BY hired_at) AS seat ' +
          'FROM agents) SELECT team, name FROM ranked WHERE seat = 1 ORDER BY team',
      ),
    ).toEqual([
      ['Billing', 'Ada Fenwick'],
      ['Escalations', 'Rosa Villanueva'],
      ['Onboarding', 'Orla Brennan'],
      ['Technical', 'Tomas Lindqvist'],
    ]);
  });
});

describe('the wider joins', () => {
  it('keeps the right-hand rows in a RIGHT JOIN', () => {
    // Nothing on the left matches, so all twelve agents survive on their own.
    expect(
      value(
        "SELECT count(*) FROM tickets t RIGHT JOIN agents a ON a.id = t.agent_id AND t.priority = 'nothing'",
      ),
    ).toBe(12);
  });

  it('keeps both sides in a FULL OUTER JOIN', () => {
    expect(
      value(
        'SELECT count(*) FROM (SELECT id FROM plans WHERE id < 3) l ' +
          'FULL OUTER JOIN (SELECT id FROM plans WHERE id > 2) r ON l.id = r.id',
      ),
    ).toBe(4);
  });

  it('multiplies rows in a CROSS JOIN, which is Chapter 4 lesson 5', () => {
    expect(value('SELECT count(*) FROM plans CROSS JOIN agents')).toBe(48);
  });
});

describe('the date functions', () => {
  it('adds a month by adding to the month, not by adding days', () => {
    // The 31st of January plus one month is the 3rd of March, because SQLite
    // makes 2026-02-31 and then normalises it. Chapter 5 lesson 3 needs this
    // to be true before it can warn anybody about it.
    expect(value("SELECT date('2026-01-31', '+1 month')")).toBe('2026-03-03');
  });

  it('understands the modifiers a report needs', () => {
    expect(value("SELECT date('2026-03-17', 'start of month')")).toBe('2026-03-01');
    expect(value("SELECT date('2026-03-01', '-7 days')")).toBe('2026-02-22');
  });

  it('formats and extracts with strftime', () => {
    expect(rows("SELECT strftime('%Y-%m', '2026-03-04'), strftime('%w', '2026-03-04')")).toEqual([
      ['2026-03', '3'],
    ]);
  });

  it('subtracts two dates through julianday', () => {
    expect(value("SELECT julianday('2026-03-04') - julianday('2026-03-01')")).toBe(3);
  });

  it('converts to a unix timestamp', () => {
    expect(value("SELECT unixepoch('2026-01-01')")).toBe(1_767_225_600);
  });

  it('returns null rather than an error for text it cannot read', () => {
    expect(rows("SELECT date('not a date') IS NULL, strftime('%Y', 'nope') IS NULL")).toEqual([
      [1, 1],
    ]);
  });

  it('rolls an out-of-range day forward instead of refusing it', () => {
    expect(rows("SELECT date('2025-11-31'), date('2026-02-30'), date('2026-13-05')")).toEqual([
      ['2025-12-01', '2026-03-02', null],
    ]);
  });

  it('does date arithmetic across the fixture', () => {
    expect(
      value(
        'SELECT round(avg(julianday(resolved_at) - julianday(opened_at)), 3) FROM tickets ' +
          'WHERE resolved_at > opened_at',
      ),
    ).toBe(7.217);
  });
});

describe('the rest of what the programme leans on', () => {
  it('explains a query plan, for Chapter 10 lesson 2', () => {
    const plan = rows("EXPLAIN QUERY PLAN SELECT * FROM customers WHERE country = 'Germany'");
    expect(String(plan[0]?.[3])).toContain('SCAN customers');
  });

  it('lists its own schema, for Chapter 9 lesson 1', () => {
    expect(value("SELECT count(*) FROM sqlite_master WHERE type = 'table'")).toBe(8);
    expect(rows("SELECT name FROM pragma_table_info('plans')")).toEqual([
      ['id'],
      ['name'],
      ['monthly_price'],
    ]);
  });

  it('compares text as text until it is cast, which is Chapter 5 lesson 5', () => {
    expect(rows("SELECT CAST('10' AS INTEGER) < CAST('9' AS INTEGER), '10' < '9'")).toEqual([
      [0, 1],
    ]);
  });

  it('divides integers into an integer, which is Chapter 5 lesson 2', () => {
    expect(rows('SELECT 7 / 2, 7.0 / 2, CAST(7 AS REAL) / 2')).toEqual([[3, 3.5, 3.5]]);
  });

  it('has the text functions Chapter 5 lesson 1 teaches', () => {
    expect(
      rows("SELECT upper('ab'), trim('  x  '), substr('abcdef', 2, 3), length('abc'), 'a' || 'b'"),
    ).toEqual([['AB', 'x', 'bcd', 3, 'ab']]);
  });

  it('separates UNION from UNION ALL, which is Chapter 6 lesson 5', () => {
    expect(value('SELECT count(*) FROM (SELECT 1 UNION SELECT 1 UNION ALL SELECT 1)')).toBe(2);
  });
});

describe('transactions, which are the recovery in Chapter 8 lesson 4', () => {
  it('puts back what a ROLLBACK undid', () => {
    const scratch = createLabDatabase();
    scratch.exec('BEGIN');
    expect(scratch.exec('DELETE FROM plans').changes).toBe(4);
    expect(scratch.exec('SELECT count(*) FROM plans').rows).toEqual([[0]]);
    scratch.exec('ROLLBACK');
    expect(scratch.exec('SELECT count(*) FROM plans').rows).toEqual([[4]]);
    scratch.close();
  });

  it('keeps what a COMMIT kept', () => {
    const scratch = createLabDatabase();
    scratch.exec('BEGIN');
    scratch.exec("DELETE FROM plans WHERE name = 'Free'");
    scratch.exec('COMMIT');
    expect(scratch.exec('SELECT count(*) FROM plans').rows).toEqual([[3]]);
    scratch.close();
  });
});
