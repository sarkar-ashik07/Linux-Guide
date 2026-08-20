import type { SqlChapterTestInput } from '../../../authoring';
import {
  answerIs,
  hasColumns,
  isSortedBy,
  rowCountIs,
  rowsAre,
  sqlPattern,
  succeeded,
} from '../../../sql-checks';

/**
 * The gate at the end of Chapter 5.
 *
 * Three items carry the chapter, and all three are quiet failures: the division
 * that returns zero, the impossible date that is accepted and moved, and the
 * `CAST` that turns unparseable text into a nought inside a total. Every one of
 * them produces a number rather than an error.
 *
 * Nothing is asked in the words a lesson used. The integer division is set on a
 * click-through rate, the date on a delivery report, and the type comparison on
 * version numbers rather than on the bare `'10' < '9'`.
 *
 * The terminal stage runs on `agents` and `invoices` shaped into bands, which
 * is a combination no lesson lab in this chapter used.
 */
const test: SqlChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'test5-integer-division',
      question:
        'A click-through rate is worked out as `clicks / impressions`, both counts. Every row shows 0. Why?',
      options: [
        'Nobody clicked',
        'The rate needs rounding to more places',
        'The impressions column is empty',
        'Two whole numbers divide to a whole number, so the fraction is discarded',
      ],
      answer: 3,
      explain: 'It reads as a data problem and is arithmetic. Multiply by `1.0` before dividing.',
    },
    {
      kind: 'command',
      id: 'test5-fix-the-division',
      prompt:
        'From `subscriptions`, return the share that have been cancelled as a decimal, named `share`. Count `cancelled_at`, divide by the row count, and keep the fraction.',
      answer: 'SELECT count(cancelled_at) * 1.0 / count(*) AS share FROM subscriptions',
      accept: [
        sqlPattern('SELECT count(cancelled_at) * 1.0 / count(*) AS share FROM subscriptions'),
        sqlPattern(
          'SELECT CAST(count(cancelled_at) AS REAL) / count(*) AS share FROM subscriptions',
        ),
      ],
      reject: [
        'SELECT count(cancelled_at) / count(*) AS share FROM subscriptions',
        'SELECT count(cancelled_at) / count(*) * 1.0 AS share FROM subscriptions',
      ],
      explain: 'The fraction has to survive the division, so the fix goes before it and not after.',
    },
    {
      kind: 'quiz',
      id: 'test5-rolled-date',
      question:
        'A delivery report has a row dated the 31st of September. The database accepted it. What did it store?',
      options: [
        'The 31st of September, exactly as given',
        'Nothing, because the date is impossible',
        'The 1st of October, rolled forward',
        'The 30th of September, the nearest real day',
      ],
      answer: 2,
      explain: 'A bad day is moved silently. Only a bad month comes back empty.',
    },
    {
      kind: 'command',
      id: 'test5-clean-the-text',
      prompt:
        'From `customers`, return how many different countries there are once whitespace is ignored, named `countries`.',
      answer: 'SELECT count(DISTINCT trim(country)) AS countries FROM customers',
      accept: [sqlPattern('SELECT count(DISTINCT trim(country)) AS countries FROM customers')],
      reject: [
        'SELECT count(DISTINCT country) AS countries FROM customers',
        'SELECT trim(count(DISTINCT country)) AS countries FROM customers',
      ],
      explain: 'The cleaning goes on the value being counted. Sixteen, not twenty-three.',
    },
    {
      kind: 'quiz',
      id: 'test5-version-numbers',
      question:
        'Version numbers are stored as text. Sorting them puts `10` before `9`. What is happening?',
      options: [
        'Text is compared character by character, so `1` beats `9` at the first position',
        'The sort is broken',
        'The versions need padding with spaces',
        'Sorting text is always random',
      ],
      answer: 0,
      explain: 'Length never enters into it. Convert to a number, or store them padded.',
    },
    {
      kind: 'command',
      id: 'test5-month-report',
      prompt:
        'From `invoices`, return each year-and-month of `issued_at` as `month` with how many were issued, named `invoices`, oldest first.',
      answer:
        "SELECT strftime('%Y-%m', issued_at) AS month, count(*) AS invoices FROM invoices GROUP BY month ORDER BY month",
      accept: [
        sqlPattern(
          "SELECT strftime('%Y-%m', issued_at) AS month, count(*) AS invoices FROM invoices GROUP BY month ORDER BY month",
        ),
      ],
      reject: [
        "SELECT strftime('%m', issued_at) AS month, count(*) AS invoices FROM invoices GROUP BY month ORDER BY month",
        'SELECT issued_at AS month, count(*) AS invoices FROM invoices GROUP BY month ORDER BY month',
      ],
      explain: 'The year has to be in the group, or the same month from two years becomes one row.',
    },
    {
      kind: 'quiz',
      id: 'test5-count-case-trap',
      question: 'Why does `count(CASE WHEN urgent THEN 1 ELSE 0 END)` return the row count?',
      options: [
        '`count` ignores the condition',
        'Zero is counted twice',
        'It needs a `GROUP BY`',
        'The `ELSE 0` gives every row a value, and `count` only asks whether the box is filled',
      ],
      answer: 3,
      explain: 'Leave the `ELSE` out for `count`, or keep it and use `sum`.',
    },
    {
      kind: 'command',
      id: 'test5-count-a-subset',
      prompt:
        'From `customers`, return the row count as `customers` and how many are `trial` as `trials`, without using `WHERE`.',
      answer:
        "SELECT count(*) AS customers, count(CASE WHEN status = 'trial' THEN 1 END) AS trials FROM customers",
      accept: [
        sqlPattern(
          "SELECT count(*) AS customers, count(CASE WHEN status = 'trial' THEN 1 END) AS trials FROM customers",
        ),
      ],
      reject: [
        "SELECT count(*) AS customers, count(CASE WHEN status = 'trial' THEN 1 ELSE 0 END) AS trials FROM customers",
        "SELECT count(*) AS customers, count(*) AS trials FROM customers WHERE status = 'trial'",
      ],
      explain: 'Two different counts of one table in one pass, which no single `WHERE` could give.',
    },
    {
      kind: 'quiz',
      id: 'test5-case-order',
      question:
        'A `CASE` bands a price as `cheap` under 50 and then `free` at 0. No row is ever `free`. Why?',
      options: [
        'The `cheap` branch is above and catches zero first',
        'Zero is not a valid price',
        '`CASE` only allows two branches',
        'The `free` branch needs an `ELSE`',
      ],
      answer: 0,
      explain:
        'First true branch wins, so the narrower condition has to be written above the wider.',
    },
    {
      kind: 'command',
      id: 'test5-round-a-percentage',
      prompt:
        'From `invoices`, return the percentage that have been paid to one decimal place, named `paid_percent`.',
      answer: 'SELECT round(count(paid_at) * 100.0 / count(*), 1) AS paid_percent FROM invoices',
      accept: [
        sqlPattern(
          'SELECT round(count(paid_at) * 100.0 / count(*), 1) AS paid_percent FROM invoices',
        ),
      ],
      reject: [
        'SELECT round(count(paid_at) * 100 / count(*), 1) AS paid_percent FROM invoices',
        'SELECT count(paid_at) * 100.0 / count(*) AS paid_percent FROM invoices',
      ],
      explain: 'The `100.0` scales it and saves the fraction at the same time.',
    },
    {
      kind: 'quiz',
      id: 'test5-cast-failure',
      question:
        'A price column is stored as text and totalled with `sum(CAST(price AS REAL))`. Some rows read `n/a`. What happens to the total?',
      options: [
        'The query fails with an error',
        'Those rows count as zero and the total is quietly too low',
        'Those rows are skipped, exactly like a null',
        'The total comes back empty',
      ],
      answer: 1,
      explain: 'A zero disappears into a sum where an error would not. PostgreSQL would refuse it.',
    },
    {
      kind: 'command',
      id: 'test5-concat',
      prompt:
        'From `plans`, return the `name`, a space, and the `monthly_price` in brackets, as one column named `label`. Use the form `Pro (49)`.',
      answer: "SELECT name || ' (' || monthly_price || ')' AS label FROM plans",
      accept: [sqlPattern("SELECT name || ' (' || monthly_price || ')' AS label FROM plans")],
      reject: [
        "SELECT name + ' (' + monthly_price + ')' AS label FROM plans",
        'SELECT name, monthly_price AS label FROM plans',
      ],
      explain: 'The bars join text, and a number is turned into text on the way in.',
    },
  ],
  lab: {
    brief:
      'Shape a set of numbers into something a person outside the team could read: a rate, a band, and a count that did not need a filter. Nothing here says which functions to use.',
    objectives: [
      {
        id: 'test5-rate',
        text: 'Return the percentage of invoices that have been paid, to one decimal place',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 92.3),
      },
      {
        id: 'test5-bands',
        text: 'Band `invoices` by `amount` into `small` under 50 and `large` otherwise, with a count named `invoices`',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 2) && hasColumns(result, ['invoices']),
      },
      {
        id: 'test5-two-counts',
        text: 'From `agents`, return the row count as `agents` and how many are on the `Technical` team as `technical`, without a `WHERE`',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 1) &&
          hasColumns(result, ['agents', 'technical']) &&
          rowsAre(result, [{ agents: 12, technical: 4 }]),
      },
      {
        id: 'test5-by-month',
        text: 'Return each year-and-month of `issued_at` with how many invoices were issued, named `invoices`, oldest first',
        check: ({ result }) =>
          succeeded(result) &&
          result.rows.length > 6 &&
          isSortedBy(result, result.columns[0] ?? '', 'asc'),
      },
      {
        id: 'test5-the-rolled-date',
        text: 'Return what the date `2026-09-31` normalises to',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 1) && answerIs(result, '2026-10-01'),
      },
    ],
    solution: [
      'SELECT round(count(paid_at) * 100.0 / count(*), 1) AS paid_percent FROM invoices',
      "SELECT CASE WHEN amount < 50 THEN 'small' ELSE 'large' END AS size, count(*) AS invoices FROM invoices GROUP BY size",
      "SELECT count(*) AS agents, count(CASE WHEN team = 'Technical' THEN 1 END) AS technical FROM agents",
      "SELECT strftime('%Y-%m', issued_at) AS month, count(*) AS invoices FROM invoices GROUP BY month ORDER BY month",
      "SELECT date('2026-09-31')",
    ],
  },
};

export default test;
