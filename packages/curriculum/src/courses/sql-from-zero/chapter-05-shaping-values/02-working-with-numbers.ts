import { defineSqlLesson } from '../../../authoring';
import { answerIs, nearly, rowCountIs, sqlPattern, succeeded, valuesOf } from '../../../sql-checks';

/**
 * `ROUND`, and the division that quietly returns zero.
 *
 * Integer division is the trap, and it is worse than it looks because the
 * answer is a number rather than an error. A conversion rate worked out as
 * `converted / total` is `0` for every rate below 100 per cent, and a report
 * showing `0` for everything reads as a data problem rather than a maths one.
 *
 * `ROUND` also pays a debt: Chapter 3 lesson 2 printed the average invoice with
 * all seventeen digits and said tidying it up was a job for later.
 */
export default defineSqlLesson({
  slug: 'working-with-numbers',
  title: 'Working with numbers',
  summary:
    'Round a number to the places you want, do arithmetic in a query, and avoid the division that returns zero.',
  minutes: 10,
  objectives: [
    'Round a value to a chosen number of decimal places',
    'Do arithmetic between columns',
    'Recognise and fix a division between two whole numbers',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Chapter 3 asked for the average invoice and got seventeen digits, with a promise that shortening it came later. This is later.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT avg(amount) AS raw, round(avg(amount), 2) AS rounded, round(avg(amount)) AS whole',
        'FROM invoices',
      ],
    },
    {
      type: 'table',
      headers: ['raw', 'rounded', 'whole'],
      rows: [['64.87834770767135', '64.88', '65']],
    },
    {
      type: 'paragraph',
      text: '`round()` takes the value and how many decimal places to keep. Leave the second argument out and it rounds to a whole number.',
    },
    {
      type: 'paragraph',
      text: 'Round at the end, when the answer is being displayed. Rounding partway through and then adding the results up gives a total that does not match its own parts.',
    },
    { type: 'heading', text: 'Arithmetic in a query' },
    {
      type: 'paragraph',
      text: 'The four operators do what you expect, on columns as well as on numbers you type.',
    },
    {
      type: 'terminal',
      lines: ['SELECT name, monthly_price, monthly_price * 12 AS yearly FROM plans ORDER BY id'],
    },
    {
      type: 'table',
      headers: ['name', 'monthly_price', 'yearly'],
      rows: [
        ['Free', '0', '0'],
        ['Starter', '19', '228'],
        ['Pro', '49', '588'],
        ['Enterprise', '199', '2388'],
      ],
    },
    {
      type: 'paragraph',
      text: 'A column that did not exist a moment ago. `AS` names it, exactly as it named a count.',
    },
    { type: 'heading', text: 'The division that returns zero' },
    {
      type: 'paragraph',
      text: 'This is the one worth the rest of the lesson. Divide one whole number by another and the answer is a whole number.',
    },
    { type: 'terminal', lines: ['SELECT 7 / 2 AS answer, 1 / 2 AS half'] },
    { type: 'table', headers: ['answer', 'half'], rows: [['3', '0']] },
    {
      type: 'paragraph',
      text: 'Seven divided by two is three, and one divided by two is zero. Nothing was rounded. The part after the point was thrown away.',
    },
    {
      type: 'paragraph',
      text: 'Now picture a conversion rate. Trials that converted, divided by trials.',
    },
    {
      type: 'paragraph',
      text: 'Both are counts, so both are whole numbers, so every rate below 100 per cent comes out as 0. The report shows a column of zeroes and looks like a broken pipeline.',
    },
    { type: 'heading', text: 'Making one of them a real number' },
    {
      type: 'paragraph',
      text: 'The fix is to make either side a number with a decimal point. Multiplying by `1.0` is the usual way.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) / 400 AS wrong, count(*) * 1.0 / 400 AS right_answer',
        'FROM tickets',
      ],
    },
    { type: 'table', headers: ['wrong', 'right_answer'], rows: [['2', '2.25']] },
    {
      type: 'paragraph',
      text: 'Two, against two point two five. The first is not a rounding of the second; it is what is left after the fraction was discarded.',
    },
    {
      type: 'paragraph',
      text: 'Writing `2.0` instead of `2` does the same thing, and so does the `CAST` in lesson 5. Any of them, every time you divide two counts.',
    },
    {
      type: 'note',
      text: 'PostgreSQL does the same thing with two integers, and so does MySQL for its integer division operator. This is not a SQLite quirk. It is how whole-number arithmetic works in most of computing, and it has produced more wrong dashboards than any other single fact in this course.',
    },
    { type: 'heading', text: 'Percentages' },
    {
      type: 'paragraph',
      text: 'A percentage is the same division with a multiplication and a rounding around it.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT round(count(agent_id) * 100.0 / count(*), 1) AS assigned_percent',
        'FROM tickets',
      ],
    },
    { type: 'table', headers: ['assigned_percent'], rows: [['80.9']] },
    {
      type: 'paragraph',
      text: 'The `100.0` does two jobs at once: it scales the answer and it stops the whole-number division.',
    },
    {
      type: 'paragraph',
      text: 'That shape — count, count, times a hundred point zero, rounded — is most of the numbers in a business report.',
    },
  ],
  commands: [
    {
      command: 'round(value, places)',
      description: 'Rounds to that many decimal places. Places is optional.',
    },
    { command: '`+ - * /`', description: 'Arithmetic, on columns as well as literal numbers.' },
    { command: '`* 1.0`', description: 'Forces a division to keep its fraction.' },
  ],
  drills: [
    {
      id: 'round-an-average',
      prompt:
        'From `invoices`, return the average `amount` to two decimal places, named `average`.',
      answer: 'SELECT round(avg(amount), 2) AS average FROM invoices',
      accept: [sqlPattern('SELECT round(avg(amount), 2) AS average FROM invoices')],
      reject: [
        'SELECT avg(amount) AS average FROM invoices',
        'SELECT round(avg(amount)) AS average FROM invoices',
        'SELECT avg(round(amount, 2)) AS average FROM invoices',
      ],
      hint: 'The rounding goes on the outside, around the average.',
      explain: 'Rounding each amount first and then averaging is a different, worse calculation.',
    },
    {
      id: 'arithmetic-column',
      prompt:
        'From `plans`, return `name` and the yearly price, named `yearly`, as twelve times `monthly_price`.',
      answer: 'SELECT name, monthly_price * 12 AS yearly FROM plans',
      accept: [sqlPattern('SELECT name, monthly_price * 12 AS yearly FROM plans')],
      reject: [
        'SELECT name, monthly_price AS yearly FROM plans',
        'SELECT name, monthly_price + 12 AS yearly FROM plans',
      ],
      explain: 'Arithmetic makes a column that is not in the table, and `AS` is what names it.',
    },
    {
      id: 'avoid-integer-division',
      prompt:
        'From `tickets`, return the share that are resolved as a decimal, named `share`. Count the resolved ones, divide by the row count, and keep the fraction.',
      answer: 'SELECT count(resolved_at) * 1.0 / count(*) AS share FROM tickets',
      accept: [
        sqlPattern('SELECT count(resolved_at) * 1.0 / count(*) AS share FROM tickets'),
        sqlPattern('SELECT count(resolved_at) * 1.0 / count(*) AS share FROM tickets;'),
      ],
      reject: [
        'SELECT count(resolved_at) / count(*) AS share FROM tickets',
        'SELECT count(resolved_at) / count(*) * 1.0 AS share FROM tickets',
      ],
      hint: 'The `1.0` has to be in before the division happens, not after.',
      explain:
        'Multiplying afterwards is too late. The fraction was already gone, so the answer is 0.0.',
    },
    {
      id: 'a-percentage',
      prompt:
        'From `tickets`, return the percentage that have an agent to one decimal place, named `assigned_percent`.',
      answer:
        'SELECT round(count(agent_id) * 100.0 / count(*), 1) AS assigned_percent FROM tickets',
      accept: [
        sqlPattern(
          'SELECT round(count(agent_id) * 100.0 / count(*), 1) AS assigned_percent FROM tickets',
        ),
      ],
      reject: [
        'SELECT round(count(agent_id) * 100 / count(*), 1) AS assigned_percent FROM tickets',
        'SELECT count(agent_id) * 100.0 / count(*) AS assigned_percent FROM tickets',
      ],
      explain:
        'The `100.0` scales it and saves it from the whole-number division at the same time.',
    },
  ],
  lab: {
    brief:
      'Work out a rate, badly and then correctly, and see how convincing the wrong answer is. Then produce the number a report would actually print.',
    objectives: [
      {
        id: 'the-wrong-rate',
        text: 'Divide the number of resolved tickets by the total, without protecting the fraction, and see what comes back',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 0),
      },
      {
        id: 'the-right-rate',
        text: 'Do it again keeping the fraction, so the answer is a decimal',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 1) &&
          nearly(valuesOf(result, result.columns[0] ?? '')[0], 0.85),
      },
      {
        id: 'as-a-percentage',
        text: 'Now the tickets that have an agent, as a percentage to one decimal place, named `assigned_percent`',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 80.9),
      },
      {
        id: 'rounded-average',
        text: 'Return the average invoice `amount` to two decimal places',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 1) && answerIs(result, 64.88),
      },
    ],
    solution: [
      'SELECT count(resolved_at) / count(*) FROM tickets',
      'SELECT count(resolved_at) * 1.0 / count(*) FROM tickets',
      'SELECT round(count(agent_id) * 100.0 / count(*), 1) AS assigned_percent FROM tickets',
      'SELECT round(avg(amount), 2) FROM invoices',
    ],
  },
  quiz: [
    {
      id: 'integer-division',
      question: 'What does `SELECT 1 / 2` return?',
      options: ['`0.5`', '`1`', 'An error', '`0`'],
      answer: 3,
      explain:
        'Two whole numbers give a whole number, and the fraction is discarded rather than rounded.',
    },
    {
      id: 'why-zeroes',
      question: 'A conversion-rate column shows 0 for every row. What is the most likely cause?',
      options: [
        'Two counts were divided, so the fraction was thrown away',
        'Nobody converted',
        'The rounding is set to zero places',
        'The join dropped the converted rows',
      ],
      answer: 0,
      explain: 'A column of zeroes reads as a data problem and is usually this instead.',
    },
    {
      id: 'where-the-fix-goes',
      question: 'Which of these gives the right answer?',
      options: ['`a / b * 1.0`', '`round(a / b, 2)`', '`a * 1.0 / b`', '`a / (b * 1)`'],
      answer: 2,
      explain: 'The fraction has to survive the division. Anything applied afterwards is too late.',
    },
    {
      id: 'when-to-round',
      question: 'Where in a calculation should rounding happen?',
      options: [
        'On each value before totalling them',
        'It makes no difference',
        'Before any division',
        'At the end, on the answer being displayed',
      ],
      answer: 3,
      explain: 'Round early and the total stops matching the parts it was built from.',
    },
  ],
  recap: {
    points: [
      '`round(value, places)` shortens a number. The second argument is optional.',
      'Arithmetic works on columns, and the result needs a name from `AS`.',
      'Dividing two whole numbers gives a whole number, and the fraction is thrown away.',
      'Multiply by `1.0` before dividing, or use `100.0` for a percentage.',
      'Round at the end, not partway through.',
    ],
    homework:
      'Work out the percentage of subscriptions that have been cancelled, to one decimal place. Then write it once without the `1.0` and confirm you get 0, so you recognise it the next time a report is full of zeroes.',
  },
});
