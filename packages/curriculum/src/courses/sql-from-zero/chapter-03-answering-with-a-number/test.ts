import type { SqlChapterTestInput } from '../../../authoring';
import {
  columnsAre,
  isSortedBy,
  rowCountIs,
  rowsAre,
  sqlPattern,
  succeeded,
  valuesOf,
} from '../../../sql-checks';

/**
 * The gate at the end of Chapter 3.
 *
 * The two items that carry the chapter are the pair nothing else can catch: a
 * blank where a zero was expected, and a group that split. Both are wrong
 * answers that arrive without an error, and a learner who can name the cause
 * has the chapter.
 *
 * Nothing is asked in the words a lesson used. The `SUM` question is set on a
 * dashboard rather than on `invoices`, and the split group is set on a city
 * column the dataset does not have, so recognising it means understanding the
 * cause rather than remembering that Germany appeared three times.
 *
 * The terminal stage runs on `events`, which no lesson lab touched. Its goals
 * narrow in one line: the whole table, then grouped, then filtered by group,
 * then filtered by row and by group at once.
 */
const test: SqlChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'test-count-star-versus-column',
      question:
        'A table has 1200 rows. `count(*)` returns 1200 and `count(assigned_to)` returns 940. What does that tell you?',
      options: [
        '260 rows were deleted',
        '260 rows have nothing in `assigned_to`',
        '`assigned_to` holds 940 different values',
        'The two counts disagree because the table changed between them',
      ],
      answer: 1,
      explain:
        'Naming a column counts the rows where the box is filled. The gap is how many are empty.',
    },
    {
      kind: 'command',
      id: 'test-count-distinct',
      prompt:
        'From `events`, return how many different `customer_id` values appear, named `customers`.',
      answer: 'SELECT count(DISTINCT customer_id) AS customers FROM events',
      accept: [sqlPattern('SELECT count(DISTINCT customer_id) AS customers FROM events')],
      reject: [
        'SELECT count(customer_id) AS customers FROM events',
        'SELECT DISTINCT count(customer_id) AS customers FROM events',
        'SELECT count(*) AS customers FROM events',
      ],
      explain: '`DISTINCT` goes inside the brackets. Outside them it would deduplicate one answer.',
    },
    {
      kind: 'quiz',
      id: 'test-sum-of-nothing',
      question:
        'A dashboard totals sales for a category that had no sales this month. The cell is blank rather than showing 0. Why?',
      options: [
        'The query failed and the error was hidden',
        'The dashboard cannot display a zero',
        '`SUM` returns empty whenever the total is below one',
        '`SUM` of no rows is empty, because there were no numbers to add',
      ],
      answer: 3,
      explain: '`count(*)` would have returned 0 there. Zero rows is a real count.',
    },
    {
      kind: 'command',
      id: 'test-group-and-sort',
      prompt:
        'From `ticket_messages`, return each `author` with how many messages they sent, named `messages`, most first.',
      answer:
        'SELECT author, count(*) AS messages FROM ticket_messages GROUP BY author ORDER BY messages DESC',
      accept: [
        sqlPattern(
          'SELECT author, count(*) AS messages FROM ticket_messages GROUP BY author ORDER BY messages DESC',
        ),
      ],
      reject: [
        'SELECT author, count(*) AS messages FROM ticket_messages ORDER BY messages DESC GROUP BY author',
        'SELECT author, count(*) AS messages FROM ticket_messages GROUP BY messages ORDER BY messages DESC',
      ],
      explain:
        'You group by the column that names the pile and sort by the name the count was given.',
    },
    {
      kind: 'quiz',
      id: 'test-split-group',
      question:
        'Grouping by `city` returns two rows that both read `Lisbon`, with different counts. What has happened?',
      options: [
        'The query needs `DISTINCT` as well as `GROUP BY`',
        'Two rows share a city but differ in another column',
        'The two values differ by a character that does not show, such as a trailing space',
        'Grouping always returns one row per distinct pair of columns',
      ],
      answer: 2,
      explain:
        'Grouping compares values exactly, so anything invisible that differs makes a second pile.',
    },
    {
      kind: 'command',
      id: 'test-having',
      prompt:
        'From `events`, return each `name` with how many times it occurred, named `occurrences`, keeping only the events that occurred 300 times or more.',
      answer:
        'SELECT name, count(*) AS occurrences FROM events GROUP BY name HAVING count(*) >= 300',
      accept: [
        sqlPattern(
          'SELECT name, count(*) AS occurrences FROM events GROUP BY name HAVING count(*) >= 300',
        ),
      ],
      reject: [
        'SELECT name, count(*) AS occurrences FROM events WHERE count(*) >= 300 GROUP BY name',
        'SELECT name, count(*) AS occurrences FROM events GROUP BY name HAVING count(*) > 300',
      ],
      explain:
        'A condition on a count has to wait for the piles, and "or more" includes 300 itself.',
    },
    {
      kind: 'quiz',
      id: 'test-where-versus-having',
      question:
        'You want the total sale per region, counting only completed orders, for regions selling over 10000. Where does each condition go?',
      options: [
        'Both in `WHERE`',
        'Both in `HAVING`',
        'Completed in `WHERE`, the total in `HAVING`',
        'Completed in `HAVING`, the total in `WHERE`',
      ],
      answer: 2,
      explain:
        'Completed is true or false for one order. A total means nothing until the region has a pile.',
    },
    {
      kind: 'quiz',
      id: 'test-execution-order',
      question: 'Which part of a query is performed last?',
      options: ['`SELECT`', '`HAVING`', '`ORDER BY`', '`GROUP BY`'],
      answer: 2,
      explain:
        'Sorting runs after the columns exist, which is why it can sort by a name made with `AS`.',
    },
    {
      kind: 'quiz',
      id: 'test-alias-portability',
      question:
        'A query filters on a name made by `AS` inside `WHERE`. It runs here. What is the safe assumption elsewhere?',
      options: [
        'Every database allows it, since it is valid SQL',
        'PostgreSQL and MySQL may refuse it, so filter on the real column',
        'It works but returns the rows in a different order',
        'It only fails when the alias contains a space',
      ],
      answer: 1,
      explain: 'Filtering on the column itself costs nothing and runs everywhere.',
    },
    {
      kind: 'command',
      id: 'test-avg-with-where',
      prompt:
        'From `invoices`, return the average `amount` of the unpaid invoices, named `average`.',
      answer: 'SELECT avg(amount) AS average FROM invoices WHERE paid_at IS NULL',
      accept: [sqlPattern('SELECT avg(amount) AS average FROM invoices WHERE paid_at IS NULL')],
      reject: [
        'SELECT avg(amount) AS average FROM invoices WHERE paid_at = NULL',
        'SELECT avg(amount) AS average FROM invoices HAVING paid_at IS NULL',
        'SELECT sum(amount) AS average FROM invoices WHERE paid_at IS NULL',
      ],
      explain:
        'Unpaid describes one invoice, so it is a `WHERE`. The average runs on what survives.',
    },
  ],
  lab: {
    brief:
      'Four results from the `events` table, each one built from the last. Nothing here tells you which words to use — only what has to be true when you are done.',
    objectives: [
      {
        id: 'size-of-the-table',
        text: 'Return how many events there are and how many different customers produced them, named `events` and `customers`',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 1) &&
          columnsAre(result, ['events', 'customers']) &&
          rowsAre(result, [{ events: 5000, customers: 399 }]),
      },
      {
        id: 'events-by-name',
        text: 'Return each event `name` with how many times it occurred',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 15),
      },
      {
        id: 'the-common-ones',
        text: 'Keep only the events that occurred 300 times or more, most frequent first',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 6) &&
          isSortedBy(result, result.columns[1] ?? '', 'desc') &&
          valuesOf(result, result.columns[1] ?? '').every((value) => Number(value) >= 300),
      },
      {
        id: 'repeat-offenders',
        text: 'Return every `customer_id` with two or more `payment_failed` events, and the count, worst first',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 8) &&
          isSortedBy(result, result.columns[1] ?? '', 'desc') &&
          valuesOf(result, result.columns[1] ?? '').every((value) => Number(value) >= 2),
      },
    ],
    solution: [
      'SELECT count(*) AS events, count(DISTINCT customer_id) AS customers FROM events',
      'SELECT name, count(*) AS occurrences FROM events GROUP BY name',
      'SELECT name, count(*) AS occurrences FROM events GROUP BY name HAVING count(*) >= 300 ORDER BY occurrences DESC',
      "SELECT customer_id, count(*) AS failures FROM events WHERE name = 'payment_failed' GROUP BY customer_id HAVING count(*) >= 2 ORDER BY failures DESC",
    ],
  },
};

export default test;
