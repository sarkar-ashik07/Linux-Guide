import { defineSqlLesson } from '../../../authoring';
import {
  answerIs,
  columnsAre,
  rowCountIs,
  rowsAre,
  sqlPattern,
  succeeded,
} from '../../../sql-checks';

/**
 * `SUM`, `AVG`, `MIN` and `MAX`, and the one that returns nothing.
 *
 * The trap here is `SUM` over an empty result. It is `NULL`, not `0`, which is
 * correct and catches everybody: a dashboard that adds up a category with no
 * rows this month prints a blank rather than a zero. `COUNT` over the same
 * empty result is `0`, and holding both facts at once is the lesson.
 *
 * The average is shown with all seventeen of its digits. Rounding is Chapter 5,
 * and dressing the number up here would mean either lying about what the
 * engine returns or teaching `ROUND` two chapters early. The honest option is
 * to print what comes back and say why it looks like that.
 */
export default defineSqlLesson({
  slug: 'adding-things-up',
  title: 'Adding things up',
  summary:
    'Total a column with SUM, average it with AVG, find the ends with MIN and MAX, and learn what SUM returns when nothing matched.',
  minutes: 10,
  objectives: [
    'Total and average a column of numbers',
    'Find the smallest and largest value in a column',
    'Know what an aggregate returns when no rows matched',
  ],
  read: [
    {
      type: 'paragraph',
      text: '`COUNT` is one of a family. The others do arithmetic on a column instead of counting rows.',
    },
    {
      type: 'paragraph',
      text: '`SUM` adds a column up. Every invoice ever issued, totalled:',
    },
    { type: 'terminal', lines: ['SELECT sum(amount) AS billed FROM invoices'] },
    { type: 'table', headers: ['billed'], rows: [['142927']] },
    {
      type: 'paragraph',
      text: 'They can be combined. Each one folds the same rows a different way, and they come back side by side.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) AS invoices, sum(amount) AS billed,',
        '       min(amount) AS smallest, max(amount) AS largest',
        'FROM invoices',
      ],
    },
    {
      type: 'table',
      headers: ['invoices', 'billed', 'smallest', 'largest'],
      rows: [['2203', '142927', '19', '199']],
    },
    {
      type: 'paragraph',
      text: 'Four numbers, one pass over the table. This is the shape most reports are built from.',
    },
    { type: 'heading', text: 'The average, undressed' },
    { type: 'paragraph', text: '`AVG` divides the total by how many there were.' },
    { type: 'terminal', lines: ['SELECT avg(amount) AS average FROM invoices'] },
    { type: 'table', headers: ['average'], rows: [['64.87834770767135']] },
    {
      type: 'paragraph',
      text: 'That is the real answer. 142927 does not divide evenly by 2203, so the result runs on for as many digits as the machine keeps.',
    },
    {
      type: 'paragraph',
      text: 'Nothing is wrong. Shortening it to `64.88` is a separate job, and Chapter 5 has the tool for it.',
    },
    { type: 'heading', text: 'Ends of a column that is not a number' },
    {
      type: 'paragraph',
      text: '`MIN` and `MAX` work on anything with an order, which includes dates and text.',
    },
    {
      type: 'terminal',
      lines: ['SELECT min(opened_at) AS first, max(opened_at) AS latest FROM tickets'],
    },
    {
      type: 'table',
      headers: ['first', 'latest'],
      rows: [['2025-02-17 18:05:19', '2026-06-30 19:53:54']],
    },
    {
      type: 'paragraph',
      text: 'That is the span of the whole ticket history, from two words of SQL.',
    },
    {
      type: 'note',
      text: 'On text these compare character by character, and every capital letter sorts before every lowercase one. `max(company)` here returns `harborview logistics ltd.`, because a lowercase `h` outranks every capital in the table. Chapter 5 has the way to compare text without the case getting in the way.',
    },
    { type: 'heading', text: 'When nothing matched' },
    {
      type: 'paragraph',
      text: 'The largest invoice is 199, so a filter above that leaves no rows at all. Watch what the two aggregates do with that.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) AS invoices, sum(amount) AS billed',
        'FROM invoices WHERE amount > 1000',
      ],
    },
    { type: 'table', headers: ['invoices', 'billed'], rows: [['0', 'NULL']] },
    {
      type: 'paragraph',
      text: 'The count is zero. The sum is empty — and empty is not zero.',
    },
    {
      type: 'paragraph',
      text: 'It is the honest answer. There were no numbers to add, so there is no total, and `SUM` says so rather than inventing one.',
    },
    {
      type: 'note',
      text: 'This is worth remembering for the day a report shows a blank where you expected `0`. The category had no rows, and `SUM` of nothing is nothing. `AVG`, `MIN` and `MAX` behave the same way. `COUNT` is the exception, because zero rows is a real count.',
    },
    { type: 'heading', text: 'They skip the empty boxes' },
    {
      type: 'paragraph',
      text: 'Every one of these ignores rows where the column is empty, exactly as `COUNT(column)` does.',
    },
    {
      type: 'paragraph',
      text: 'That matters most for `AVG`, which divides by the number of values it found rather than the number of rows.',
    },
  ],
  commands: [
    { command: 'sum(column)', description: 'Adds the column up. Empty when no rows matched.' },
    { command: 'avg(column)', description: 'The average. Divides by how many values it found.' },
    { command: 'min(column)', description: 'The smallest value. Works on dates and text too.' },
    { command: 'max(column)', description: 'The largest value.' },
  ],
  drills: [
    {
      id: 'sum-amount',
      prompt: 'From `invoices`, return the total of `amount`, named `billed`.',
      answer: 'SELECT sum(amount) AS billed FROM invoices',
      accept: [sqlPattern('SELECT sum(amount) AS billed FROM invoices')],
      reject: [
        'SELECT total(amount) AS billed FROM invoices',
        'SELECT count(amount) AS billed FROM invoices',
        'SELECT amount AS billed FROM invoices',
      ],
      explain: '`SUM` adds the values. `COUNT` would have told you how many there were.',
    },
    {
      id: 'avg-price',
      prompt: 'From `plans`, return the average of `monthly_price`, named `average`.',
      answer: 'SELECT avg(monthly_price) AS average FROM plans',
      accept: [sqlPattern('SELECT avg(monthly_price) AS average FROM plans')],
      reject: [
        'SELECT average(monthly_price) AS average FROM plans',
        'SELECT sum(monthly_price) AS average FROM plans',
      ],
      hint: 'The function is three letters.',
      explain: 'The free plan counts as a zero, and it pulls the average down. It is still a row.',
    },
    {
      id: 'min-max-together',
      prompt:
        'From `invoices`, return the smallest and largest `amount`, named `smallest` and `largest`.',
      answer: 'SELECT min(amount) AS smallest, max(amount) AS largest FROM invoices',
      accept: [sqlPattern('SELECT min(amount) AS smallest, max(amount) AS largest FROM invoices')],
      reject: [
        'SELECT min(amount), max(amount) FROM invoices',
        'SELECT max(amount) AS smallest, min(amount) AS largest FROM invoices',
      ],
      explain: 'Two aggregates in one `SELECT`, each named. The table is read once.',
    },
    {
      id: 'sum-with-where',
      prompt:
        'From `invoices`, return the total `amount` of the unpaid ones, named `outstanding`. Unpaid means `paid_at` is empty.',
      answer: 'SELECT sum(amount) AS outstanding FROM invoices WHERE paid_at IS NULL',
      accept: [sqlPattern('SELECT sum(amount) AS outstanding FROM invoices WHERE paid_at IS NULL')],
      reject: [
        'SELECT sum(amount) AS outstanding FROM invoices WHERE paid_at = NULL',
        'SELECT sum(amount) AS outstanding FROM invoices WHERE paid_at IS NOT NULL',
        'SELECT count(*) AS outstanding FROM invoices WHERE paid_at IS NULL',
      ],
      hint: 'Only `IS NULL` finds an empty box.',
      explain:
        'This is the number a finance team asks for by name, and it is `WHERE` and `SUM` together.',
    },
  ],
  lab: {
    brief:
      'Money owed, in three steps. Find the total billed, then the part of it nobody has paid, then prove to yourself what happens when the filter matches nothing.',
    objectives: [
      {
        id: 'total-billed',
        text: 'Return the total of `amount` across every invoice',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 1) && answerIs(result, 142927),
      },
      {
        id: 'still-owed',
        text: 'Return how many invoices are unpaid and what they come to, named `invoices` and `outstanding`',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 1) &&
          columnsAre(result, ['invoices', 'outstanding']) &&
          rowsAre(result, [{ invoices: 169, outstanding: 12511 }]),
      },
      {
        id: 'nothing-matched',
        text: 'Return the total `amount` of invoices over 1000, and see that it comes back empty rather than zero',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, null),
      },
    ],
    solution: [
      'SELECT sum(amount) FROM invoices',
      'SELECT count(*) AS invoices, sum(amount) AS outstanding FROM invoices WHERE paid_at IS NULL',
      'SELECT sum(amount) FROM invoices WHERE amount > 1000',
    ],
  },
  quiz: [
    {
      id: 'sum-of-nothing',
      question: 'A `WHERE` matches no rows. What does `sum(amount)` return?',
      options: ['`0`', 'An error', 'Empty', 'The sum of the whole table'],
      answer: 2,
      explain: 'There were no numbers to add, so there is no total. `count(*)` would return 0.',
    },
    {
      id: 'count-of-nothing',
      question: 'For that same query, what does `count(*)` return?',
      options: ['`0`', 'Empty', 'An error', 'One row per column'],
      answer: 0,
      explain: 'Zero rows is a real count, so it is a real number. This is where `COUNT` differs.',
    },
    {
      id: 'avg-denominator',
      question: 'A column has 100 rows, and 20 of them are empty. What does `avg` divide by?',
      options: ['100', '80', '20', 'It refuses to run'],
      answer: 1,
      explain:
        'Empty boxes are skipped, so the total of 80 values is divided by 80, not by the row count.',
    },
    {
      id: 'min-on-text',
      question: 'Can `MIN` and `MAX` be used on a column of text?',
      options: [
        'No, only on numbers',
        'Only if the text looks like a number',
        'Yes, and they compare it character by character',
        'Only with `DISTINCT`',
      ],
      answer: 2,
      explain: 'Anything with an order has ends, which is why they work on dates as well.',
    },
  ],
  recap: {
    points: [
      '`SUM` totals a column, `AVG` averages it, `MIN` and `MAX` find its ends.',
      'They can be written side by side, and the table is read once.',
      'All of them skip rows where the column is empty.',
      'With no matching rows they return empty, not zero. `COUNT` returns zero.',
      'An average is printed with every digit it has. Tidying it up comes later.',
    ],
    homework:
      'Run `SELECT count(*), sum(amount), avg(amount) FROM invoices WHERE paid_at IS NULL`, then multiply the average by the count on paper and check it against the sum. Then change the `WHERE` to something no invoice matches and look at all three answers again.',
  },
});
