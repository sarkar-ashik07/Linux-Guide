import type { MilestoneInput, SqlObjectiveContext } from '../../../types';
import {
  answerIs,
  columnsAre,
  isSortedBy,
  rowCountIs,
  rowsAre,
  sqlPattern,
  succeeded,
  valuesOf,
} from '../../../sql-checks';

/**
 * The gate at the end of the first three chapters of SQL.
 *
 * A chapter test asks whether a chapter landed. This asks whether any of it
 * survived, and whether two chapters can be used at once — so every item here
 * needs at least two. A count from Chapter 3 over a `LIKE` from Chapter 2. An
 * `ORDER BY` from Chapter 1 sorting a group that Chapter 3 made. A `NULL` from
 * Chapter 2 seen through an aggregate that skips it.
 *
 * Nothing is recycled from the three chapter tests or from any lesson. At a
 * hundred per cent pass mark a repeated question is a free pass, and a gate
 * enforces both the wording and the ids.
 *
 * The terminal stage runs on `ticket_messages`, the one table no lab in the
 * three covered chapters ever queried. That is the database equivalent of a
 * shell milestone opening in an unfamiliar directory, and a gate enforces it —
 * `cwd` means nothing here, so the rule had to be stated in another currency.
 *
 * It is one investigation rather than five errands: how much work a support
 * thread takes. Each goal narrows the one before it, and the fourth needs
 * `WHERE`, `GROUP BY`, `HAVING` and `ORDER BY` in the same query.
 */
const milestone: MilestoneInput<SqlObjectiveContext> = {
  title: 'Milestone: your first three chapters',
  intro:
    'This exam covers Chapters 1 to 3 together. Almost every question needs two of them at once, and none of them has been asked before in these words. It ends at a database, with one investigation to finish.',
  items: [
    {
      kind: 'quiz',
      id: 'sm1-distinct-versus-group',
      question:
        '`SELECT DISTINCT country FROM customers` and `SELECT country FROM customers GROUP BY country` return the same rows. What can only the second one also do?',
      options: [
        'Sort the result',
        'Return a count alongside each country',
        'Remove the duplicate countries',
        'Filter with `WHERE`',
      ],
      answer: 1,
      explain:
        'Both deduplicate. Grouping also makes a pile per value, which is the thing an aggregate can describe.',
    },
    {
      kind: 'command',
      id: 'sm1-count-a-pattern',
      prompt:
        'From `customers`, return how many companies have `Analytics` anywhere in the name, named `n`.',
      answer: "SELECT count(*) AS n FROM customers WHERE company LIKE '%Analytics%'",
      accept: [sqlPattern("SELECT count(*) AS n FROM customers WHERE company LIKE '%Analytics%'")],
      reject: [
        "SELECT count(*) AS n FROM customers WHERE company = '%Analytics%'",
        "SELECT count(*) AS n FROM customers WHERE company LIKE 'Analytics%'",
        "SELECT company FROM customers WHERE company LIKE '%Analytics%'",
      ],
      explain:
        'A pattern from Chapter 2 inside a count from Chapter 3. A `%` on each side allows text before and after.',
    },
    {
      kind: 'quiz',
      id: 'sm1-count-column-equals-is-not-null',
      question: 'Which query returns the same number as `SELECT count(paid_at) FROM invoices`?',
      options: [
        '`SELECT count(*) FROM invoices`',
        '`SELECT count(*) FROM invoices WHERE paid_at IS NULL`',
        '`SELECT count(*) FROM invoices WHERE paid_at IS NOT NULL`',
        '`SELECT count(DISTINCT paid_at) FROM invoices`',
      ],
      answer: 2,
      explain:
        'Counting a column counts the rows where it is filled, which is what `IS NOT NULL` selects.',
    },
    {
      kind: 'command',
      id: 'sm1-group-a-set',
      prompt:
        'From `events`, return each event `name` beginning with `plan` and how many times it happened, named `times`, most first.',
      answer:
        "SELECT name, count(*) AS times FROM events WHERE name LIKE 'plan%' GROUP BY name ORDER BY times DESC",
      accept: [
        sqlPattern(
          "SELECT name, count(*) AS times FROM events WHERE name LIKE 'plan%' GROUP BY name ORDER BY times DESC",
        ),
      ],
      reject: [
        "SELECT name, count(*) AS times FROM events WHERE name LIKE '%plan%' GROUP BY name ORDER BY times DESC",
        "SELECT name, count(*) AS times FROM events GROUP BY name HAVING name LIKE 'plan%' ORDER BY times",
      ],
      explain:
        'Beginning with means one `%`, on the right only. The filter is about a row, so it is a `WHERE`.',
    },
    {
      kind: 'quiz',
      id: 'sm1-sort-a-group',
      question:
        'A grouped query names its count `total` with `AS`. Which of these can use the name `total`?',
      options: ['`WHERE`', '`FROM`', '`ORDER BY`', 'Nothing, once it is grouped'],
      answer: 2,
      explain: 'Sorting is the last thing performed, so every name the query made exists by then.',
    },
    {
      kind: 'command',
      id: 'sm1-count-a-range',
      prompt:
        'From `invoices`, return how many have an `amount` from 19 to 49 inclusive, named `invoices`.',
      answer: 'SELECT count(*) AS invoices FROM invoices WHERE amount BETWEEN 19 AND 49',
      accept: [
        sqlPattern('SELECT count(*) AS invoices FROM invoices WHERE amount BETWEEN 19 AND 49'),
      ],
      reject: [
        'SELECT count(*) AS invoices FROM invoices WHERE amount > 19 AND amount < 49',
        'SELECT count(*) AS invoices FROM invoices WHERE amount IN (19, 49)',
      ],
      explain: '`BETWEEN` includes both ends, which is what "inclusive" asks for.',
    },
    {
      kind: 'quiz',
      id: 'sm1-null-condition-placement',
      question:
        'You want, per priority, how many tickets are unresolved — and only the priorities with more than 20 of them. Where do the two conditions go?',
      options: [
        'Both in `WHERE`',
        '`resolved_at IS NULL` in `WHERE`, the count in `HAVING`',
        '`resolved_at IS NULL` in `HAVING`, the count in `WHERE`',
        'Both in `HAVING`',
      ],
      answer: 1,
      explain:
        'One is true or false for a single ticket. The other means nothing until a pile exists.',
    },
    {
      kind: 'command',
      id: 'sm1-distinct-inside-a-filter',
      prompt:
        'From `customers`, return how many different countries the `churned` customers are in, named `countries`.',
      answer: "SELECT count(DISTINCT country) AS countries FROM customers WHERE status = 'churned'",
      accept: [
        sqlPattern(
          "SELECT count(DISTINCT country) AS countries FROM customers WHERE status = 'churned'",
        ),
      ],
      reject: [
        "SELECT count(country) AS countries FROM customers WHERE status = 'churned'",
        "SELECT DISTINCT count(country) AS countries FROM customers WHERE status = 'churned'",
        'SELECT count(DISTINCT country) AS countries FROM customers',
      ],
      explain:
        'The filter runs first and the count of different values describes what survived it.',
    },
    {
      kind: 'quiz',
      id: 'sm1-limit-on-a-group',
      question: 'What does adding `LIMIT 3` to a sorted, grouped query give you?',
      options: [
        'The three largest groups, if the sort put them first',
        'Three rows from each group',
        'The first three rows of the table before grouping',
        'An error, because `LIMIT` cannot follow `GROUP BY`',
      ],
      answer: 0,
      explain:
        'Grouping makes the rows, sorting orders them, and `LIMIT` takes from the top of that.',
    },
    {
      kind: 'command',
      id: 'sm1-top-two-resolved',
      prompt:
        'From `tickets`, return the two priorities with the most resolved tickets, and the count named `tickets`.',
      answer:
        'SELECT priority, count(*) AS tickets FROM tickets WHERE resolved_at IS NOT NULL GROUP BY priority ORDER BY tickets DESC LIMIT 2',
      accept: [
        sqlPattern(
          'SELECT priority, count(*) AS tickets FROM tickets WHERE resolved_at IS NOT NULL GROUP BY priority ORDER BY tickets DESC LIMIT 2',
        ),
      ],
      reject: [
        'SELECT priority, count(*) AS tickets FROM tickets WHERE resolved_at IS NULL GROUP BY priority ORDER BY tickets DESC LIMIT 2',
        'SELECT priority, count(*) AS tickets FROM tickets GROUP BY priority ORDER BY tickets DESC LIMIT 2',
      ],
      explain:
        'Four parts from three chapters: a `NULL` test, a group, a sort by the name, and a limit.',
    },
    {
      kind: 'quiz',
      id: 'sm1-empty-total',
      question:
        'A filter matches no rows. Which pair of answers is correct for `count(*)` and `sum(amount)`?',
      options: [
        'Both are 0',
        'Both are empty',
        '`count(*)` is 0 and `sum(amount)` is empty',
        '`count(*)` is empty and `sum(amount)` is 0',
      ],
      answer: 2,
      explain: 'Zero rows is a real count. A total of no numbers is not a number.',
    },
    {
      kind: 'command',
      id: 'sm1-two-aggregates-filtered',
      prompt:
        'From `invoices`, return how many have an `amount` from 19 to 49 and their average, named `invoices` and `average`.',
      answer:
        'SELECT count(*) AS invoices, avg(amount) AS average FROM invoices WHERE amount BETWEEN 19 AND 49',
      accept: [
        sqlPattern(
          'SELECT count(*) AS invoices, avg(amount) AS average FROM invoices WHERE amount BETWEEN 19 AND 49',
        ),
      ],
      reject: [
        'SELECT count(*) AS invoices, sum(amount) AS average FROM invoices WHERE amount BETWEEN 19 AND 49',
        'SELECT count(*) AS invoices, avg(amount) AS average FROM invoices',
      ],
      explain: 'Two aggregates over one filtered set, and the table is read once.',
    },
    {
      kind: 'quiz',
      id: 'sm1-order-of-work',
      question: 'Which of these happens first when the database performs a query?',
      options: [
        'The columns in `SELECT` are worked out',
        'Rows are thrown away by `WHERE`',
        'Groups are dropped by `HAVING`',
        'The result is sorted',
      ],
      answer: 1,
      explain:
        'The written order is not the performed order. `WHERE` is second, and `SELECT` is fifth.',
    },
    {
      kind: 'command',
      id: 'sm1-group-not-null',
      prompt:
        'From `subscriptions`, return each `plan_id` with how many of its subscriptions were cancelled, named `cancelled`.',
      answer:
        'SELECT plan_id, count(cancelled_at) AS cancelled FROM subscriptions GROUP BY plan_id',
      accept: [
        sqlPattern(
          'SELECT plan_id, count(cancelled_at) AS cancelled FROM subscriptions GROUP BY plan_id',
        ),
      ],
      reject: [
        'SELECT plan_id, count(*) AS cancelled FROM subscriptions GROUP BY plan_id',
        'SELECT plan_id, count(cancelled_at) AS cancelled FROM subscriptions',
      ],
      explain:
        'Counting the column skips the ones still running, so the star would have counted every subscription.',
    },
    {
      kind: 'quiz',
      id: 'sm1-invisible-difference',
      question:
        "A grouped report shows 23 countries. Filtering with `WHERE country = 'Germany'` gives 50 rows, but the German group in the report reads 53 across three rows. What is going on?",
      options: [
        'The report counted some customers twice',
        'Three values print as Germany but differ, so they group separately and `=` matched one',
        '`WHERE` is case sensitive and the report is not',
        'The report included the churned customers and the filter did not',
      ],
      answer: 1,
      explain:
        'Grouping compares exactly. An invisible difference makes a second pile and defeats an equality test.',
    },
  ],
  lab: {
    brief:
      'A table you have not opened before: `ticket_messages`, every message ever sent about a support ticket. Its columns are `id`, `ticket_id`, `author`, `body` and `sent_at`. Five results, each narrowing the one before it. Nothing here says which words to use.',
    objectives: [
      {
        id: 'sm1-how-big',
        text: 'Return how many messages there are and how many tickets they belong to, named `messages` and `tickets`',
        check: ({ result }) =>
          succeeded(result) &&
          columnsAre(result, ['messages', 'tickets']) &&
          rowsAre(result, [{ messages: 3051, tickets: 900 }]),
      },
      {
        id: 'sm1-who-writes',
        text: 'Return each `author` with how many messages they sent, the busier one first',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 2) &&
          isSortedBy(result, result.columns[1] ?? '', 'desc') &&
          valuesOf(result, result.columns[0] ?? '').includes('agent'),
      },
      {
        id: 'sm1-long-threads',
        text: 'Return every `ticket_id` with 7 or more messages, and the count',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 26) &&
          valuesOf(result, result.columns[1] ?? '').every((value) => Number(value) >= 7),
      },
      {
        id: 'sm1-agent-effort',
        text: 'Count only the messages written by an `agent`, and return the tickets that took 3 or more of them, worst first',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 42) &&
          isSortedBy(result, result.columns[1] ?? '', 'desc') &&
          valuesOf(result, result.columns[1] ?? '').every((value) => Number(value) >= 3),
      },
      {
        id: 'sm1-never-answered',
        text: 'Return how many different tickets an `agent` ever replied to',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 728),
      },
    ],
    solution: [
      'SELECT count(*) AS messages, count(DISTINCT ticket_id) AS tickets FROM ticket_messages',
      'SELECT author, count(*) AS messages FROM ticket_messages GROUP BY author ORDER BY messages DESC',
      'SELECT ticket_id, count(*) AS messages FROM ticket_messages GROUP BY ticket_id HAVING count(*) >= 7',
      "SELECT ticket_id, count(*) AS replies FROM ticket_messages WHERE author = 'agent' GROUP BY ticket_id HAVING count(*) >= 3 ORDER BY replies DESC",
      "SELECT count(DISTINCT ticket_id) AS answered FROM ticket_messages WHERE author = 'agent'",
    ],
  },
};

export default milestone;
