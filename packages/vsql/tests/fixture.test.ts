/**
 * The fixture's load-bearing properties.
 *
 * Every rule in "Design rules the fixture must satisfy" in
 * `docs/curriculum/sql-from-zero.md` has a test here, because each one is a
 * lesson's only reason to work. A `LEFT JOIN` lesson with no unassigned ticket
 * is an `INNER JOIN` lesson with extra words, and nothing else in the build
 * would notice.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { createLabDatabase, initVsql, type Database } from '../src/index';

let db: Database;

beforeAll(async () => {
  await initVsql();
  db = createLabDatabase();
});

/** The single value a one-row, one-column query returned. */
function value(sql: string): unknown {
  const result = db.exec(sql);
  expect(result.error).toBeNull();
  return result.rows[0]?.[0];
}

function count(sql: string): number {
  const answer = value(sql);
  expect(typeof answer).toBe('number');
  return answer as number;
}

describe('the tables the plan asks for', () => {
  // Straight from the table in "The dataset". The plan writes them as
  // approximate; these are what the seeded generator actually produced.
  const rows = {
    plans: 4,
    customers: 400,
    subscriptions: 450,
    invoices: 2_203,
    agents: 12,
    tickets: 900,
    ticket_messages: 3_051,
    events: 5_000,
  } as const;

  for (const [table, expected] of Object.entries(rows)) {
    it(`${table} holds ${String(expected)} rows`, () => {
      expect(count(`SELECT count(*) FROM ${table}`)).toBe(expected);
    });
  }

  it('has nothing else in it', () => {
    const names = db
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .rows.map((row) => row[0]);
    expect(names).toEqual(Object.keys(rows).sort());
  });
});

describe('nullable columns', () => {
  it('leaves cancelled_at empty on a running subscription', () => {
    // Chapter 2's NULL lesson and Chapter 5's date arithmetic both hang off
    // this being a real null rather than an empty string or a sentinel date.
    expect(count('SELECT count(*) FROM subscriptions WHERE cancelled_at IS NULL')).toBe(274);
    expect(count('SELECT count(*) FROM subscriptions WHERE cancelled_at IS NOT NULL')).toBe(176);
    expect(count("SELECT count(*) FROM subscriptions WHERE cancelled_at = ''")).toBe(0);
  });

  it('leaves paid_at empty on an unpaid invoice', () => {
    expect(count('SELECT count(*) FROM invoices WHERE paid_at IS NULL')).toBe(169);
  });

  it('leaves resolved_at empty on an open ticket', () => {
    expect(count('SELECT count(*) FROM tickets WHERE resolved_at IS NULL')).toBe(135);
  });
});

describe('tickets with no agent', () => {
  it('exist, which is what makes LEFT JOIN teach something', () => {
    expect(count('SELECT count(*) FROM tickets WHERE agent_id IS NULL')).toBe(172);
  });

  it('are the whole difference between the two joins', () => {
    const unassigned = count('SELECT count(*) FROM tickets WHERE agent_id IS NULL');
    const inner = count('SELECT count(*) FROM tickets t JOIN agents a ON a.id = t.agent_id');
    const left = count('SELECT count(*) FROM tickets t LEFT JOIN agents a ON a.id = t.agent_id');
    expect(left - inner).toBe(unassigned);
    expect(unassigned).toBeGreaterThan(0);
  });
});

describe('customers and their subscriptions', () => {
  it('includes customers with none, for the anti-join in Chapter 6', () => {
    expect(
      count(
        'SELECT count(*) FROM customers c WHERE NOT EXISTS ' +
          '(SELECT 1 FROM subscriptions s WHERE s.customer_id = c.id)',
      ),
    ).toBe(38);
  });

  it('includes customers with two, for the doubled rows in Chapter 4', () => {
    expect(
      count(
        'SELECT count(*) FROM (SELECT customer_id FROM subscriptions ' +
          'GROUP BY customer_id HAVING count(*) = 2)',
      ),
    ).toBe(88);
  });

  it('makes a careless join count more customers than there are', () => {
    // The mistake Chapter 4 lesson 5 exists to stop: this number is bigger than
    // the 400 rows in `customers`, and nothing in the query looks wrong.
    expect(
      count('SELECT count(*) FROM customers c JOIN subscriptions s ON s.customer_id = c.id'),
    ).toBe(450);
  });

  it('never gives a customer more than two', () => {
    expect(
      count(
        'SELECT count(*) FROM (SELECT customer_id FROM subscriptions ' +
          'GROUP BY customer_id HAVING count(*) > 2)',
      ),
    ).toBe(0);
  });
});

describe('the deliberate dirt', () => {
  it('has trailing whitespace in the country column', () => {
    expect(count('SELECT count(*) FROM customers WHERE country <> rtrim(country)')).toBe(9);
  });

  it('splits the country list until somebody trims it', () => {
    // 23 spellings, 16 countries. This gap is the Chapter 9 lesson 4 exercise.
    expect(count('SELECT count(DISTINCT country) FROM customers')).toBe(23);
    expect(count('SELECT count(DISTINCT trim(country)) FROM customers')).toBe(16);
  });

  it('holds one company under two spellings', () => {
    const rows = db.exec(
      "SELECT id, company, country FROM customers WHERE lower(company) LIKE 'harborview logistics%' ORDER BY id",
    ).rows;
    expect(rows).toEqual([
      [38, 'Harborview Logistics', 'United States'],
      [292, 'harborview logistics ltd.', 'United States'],
    ]);
  });

  it('splits that company across a revenue query, which is the point', () => {
    // Both rows must reach the money, or the duplicate is invisible in exactly
    // the query Chapter 9 lesson 4 uses to expose it. The generator forces both
    // onto a billed plan for this reason rather than leaving it to the shuffle.
    const rows = db.exec(
      'SELECT c.company, sum(i.amount) FROM customers c ' +
        'JOIN subscriptions s ON s.customer_id = c.id ' +
        'JOIN invoices i ON i.subscription_id = s.id ' +
        "WHERE lower(c.company) LIKE 'harborview logistics%' GROUP BY c.company ORDER BY c.company",
    ).rows;
    expect(rows.map((row) => row[0])).toEqual([
      'Harborview Logistics',
      'harborview logistics ltd.',
    ]);
    for (const row of rows) expect(row[1]).toBeGreaterThan(0);
  });

  it('holds calendar dates that do not exist', () => {
    const rows = db.exec(
      'SELECT issued_at FROM invoices WHERE issued_at <> date(issued_at) ORDER BY issued_at',
    ).rows;
    expect(rows).toEqual([['2025-11-31'], ['2026-02-30']]);
  });

  it('does not have SQLite reject those dates, which is the surprise', () => {
    // SQLite rolls both forward rather than complaining, so a learner who only
    // calls `date()` never finds out. That is the lesson.
    expect(value("SELECT date('2025-11-31')")).toBe('2025-12-01');
    expect(value("SELECT date('2026-02-30')")).toBe('2026-03-02');
  });

  it('holds tickets resolved before they were opened', () => {
    expect(count('SELECT count(*) FROM tickets WHERE resolved_at < opened_at')).toBe(3);
  });

  it('has no dirt beyond what was asked for', () => {
    // Every fault above is a fixture feature with a lesson attached. Anything
    // else would be an accident, and an accident nobody wrote a lesson for is
    // just a wrong answer waiting for a learner.
    expect(count('SELECT count(*) FROM invoices WHERE paid_at < issued_at')).toBe(0);
    expect(count('SELECT count(*) FROM subscriptions WHERE cancelled_at < started_at')).toBe(0);
    expect(count('SELECT count(*) FROM customers WHERE signup_date <> date(signup_date)')).toBe(0);
    expect(count('SELECT count(*) FROM events WHERE occurred_at <> datetime(occurred_at)')).toBe(0);
  });
});

describe('answers that cannot be guessed', () => {
  it('never makes "how many" a number somebody would try', () => {
    // The plan's rule: no table where the answer to "how many" is 3. The two
    // small tables are small because the domain is, and neither is 1, 2 or 3.
    const counts = ['plans', 'customers', 'subscriptions', 'invoices', 'agents', 'tickets'].map(
      (table) => count(`SELECT count(*) FROM ${table}`),
    );
    for (const total of counts) expect(total).toBeGreaterThan(3);
  });

  it('spreads customers over enough countries to be worth grouping', () => {
    const top = db.exec(
      'SELECT trim(country), count(*) FROM customers GROUP BY 1 ORDER BY 2 DESC LIMIT 1',
    ).rows[0];
    expect(top?.[0]).toBe('United States');
    expect(top?.[1]).toBeLessThan(200);
  });
});

describe('data a learner will read for forty hours', () => {
  it('bills every invoice at its plan price', () => {
    // Chapter 9 lesson 5 is about checking your own answer, and this is the
    // reconciliation it leans on: invoice totals must fall out of plan prices.
    expect(
      count(
        'SELECT count(*) FROM invoices i ' +
          'JOIN subscriptions s ON s.id = i.subscription_id ' +
          'JOIN plans p ON p.id = s.plan_id WHERE i.amount <> p.monthly_price',
      ),
    ).toBe(0);
  });

  it('never bills a free plan', () => {
    expect(
      count(
        'SELECT count(*) FROM subscriptions s WHERE s.plan_id = 1 AND EXISTS ' +
          '(SELECT 1 FROM invoices i WHERE i.subscription_id = s.id)',
      ),
    ).toBe(0);
  });

  it('leaves the free subscriptions, and only those, with nothing to invoice', () => {
    // Chapter 6's anti-join needs rows on one side with no match on the other,
    // and this is where they come from. Stated as the relationship rather than
    // as a number, because how many customers the seed puts on the free plan is
    // an accident and "there are some, and they are the free ones" is not.
    const free = count('SELECT count(*) FROM subscriptions WHERE plan_id = 1');
    const unbilled = count(
      'SELECT count(*) FROM subscriptions s WHERE NOT EXISTS ' +
        '(SELECT 1 FROM invoices i WHERE i.subscription_id = s.id)',
    );
    expect(unbilled).toBe(free);
    expect(free).toBeGreaterThan(20);
  });

  it('never assigns a ticket to somebody who had not been hired', () => {
    expect(
      count(
        'SELECT count(*) FROM tickets t JOIN agents a ON a.id = t.agent_id ' +
          'WHERE a.hired_at > date(t.opened_at)',
      ),
    ).toBe(0);
  });

  it('never puts an agent reply on a ticket nobody was assigned', () => {
    expect(
      count(
        'SELECT count(*) FROM ticket_messages m JOIN tickets t ON t.id = m.ticket_id ' +
          "WHERE t.agent_id IS NULL AND m.author = 'agent'",
      ),
    ).toBe(0);
  });

  it('opens every ticket at or after its customer signed up', () => {
    expect(
      count(
        'SELECT count(*) FROM tickets t JOIN customers c ON c.id = t.customer_id ' +
          'WHERE date(t.opened_at) < c.signup_date',
      ),
    ).toBe(0);
  });

  it('starts every ticket with the customer, at the moment it was opened', () => {
    expect(
      count(
        'SELECT count(*) FROM tickets t WHERE NOT EXISTS (SELECT 1 FROM ticket_messages m ' +
          "WHERE m.ticket_id = t.id AND m.sent_at = t.opened_at AND m.author = 'customer')",
      ),
    ).toBe(0);
  });

  it('hands out primary keys that climb with time', () => {
    // An auto-incrementing key that disagreed with its own timestamp would
    // teach a learner to distrust the one column they can rely on, and
    // Chapter 7 reads rows in exactly that order.
    const outOfOrder = (table: string, column: string): number =>
      count(
        `SELECT count(*) FROM ${table} a JOIN ${table} b ON b.id = a.id + 1 ` +
          `WHERE b.${column} < a.${column}`,
      );
    expect(outOfOrder('customers', 'signup_date')).toBe(0);
    expect(outOfOrder('events', 'occurred_at')).toBe(0);
    expect(outOfOrder('ticket_messages', 'sent_at')).toBe(0);
    // Tickets and invoices each carry the impossible dates, and those are the
    // only rows that break the climb.
    expect(outOfOrder('tickets', 'opened_at')).toBe(0);
    expect(outOfOrder('invoices', 'issued_at')).toBe(2);
  });

  it('runs from the start of 2025 to the middle of 2026', () => {
    expect(value('SELECT min(signup_date) FROM customers')).toBe('2025-01-08');
    expect(value('SELECT max(signup_date) FROM customers')).toBe('2026-06-27');
  });

  it('grows, so a month-over-month question has an answer', () => {
    const monthly = db.exec(
      "SELECT strftime('%Y-%m', issued_at) AS month, sum(amount) FROM invoices " +
        'GROUP BY month ORDER BY month',
    ).rows;
    expect(monthly.length).toBeGreaterThan(15);
    const first = monthly[0]?.[1] as number;
    const last = monthly[monthly.length - 1]?.[1] as number;
    expect(last).toBeGreaterThan(first * 5);
  });
});

describe('the schema itself', () => {
  it('declares the relationships, so Chapter 9 can read them', () => {
    const keys = db.exec("SELECT count(*) FROM pragma_foreign_key_list('tickets')").rows[0]?.[0];
    expect(keys).toBe(2);
  });

  it('leaves foreign keys switched off, as SQLite does', () => {
    // Not a tuned database. The learner gets the one everybody else gets, and
    // Chapter 8 can talk about what that means.
    expect(value('PRAGMA foreign_keys')).toBe(0);
  });

  it('carries no secondary index, so Chapter 10 can add the first one', () => {
    expect(count("SELECT count(*) FROM sqlite_master WHERE type = 'index'")).toBe(0);
  });
});
