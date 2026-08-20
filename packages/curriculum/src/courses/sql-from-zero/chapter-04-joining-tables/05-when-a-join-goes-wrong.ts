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
 * The lesson that stops a learner shipping a confident wrong number.
 *
 * A join that doubles rows is the most common serious mistake in analyst SQL,
 * and it is dangerous precisely because nothing fails. The number is plausible,
 * the query is short, and the report is wrong.
 *
 * The worked example does both damages at once, which is the honest shape of
 * it: `tickets` joined to `customers` and then to `subscriptions` returns 985
 * rows for 816 real tickets, out of 900. Some vanished and others multiplied,
 * and 985 looks exactly as trustworthy as 900 would have.
 *
 * The counterexample matters as much. Summing invoices down a three-table chain
 * is safe, because every step is many-to-one. "Joins double things" would be a
 * superstition; "a join to a table with several matching rows multiplies" is a
 * rule you can apply.
 */
export default defineSqlLesson({
  slug: 'when-a-join-goes-wrong',
  title: 'When a join goes wrong',
  summary:
    'Recognise a join that multiplies rows, know why the wrong total looks reasonable, and learn to check before you report a number.',
  minutes: 12,
  objectives: [
    'Predict when a join will produce more rows than it started with',
    'Tell a safe chain from one that multiplies',
    'Check a joined result before trusting a number from it',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Everything so far in this chapter worked. This lesson is about the joins that also work, and give the wrong answer.',
    },
    {
      type: 'paragraph',
      text: 'Nothing here produces an error. That is what makes it the most expensive thing in the chapter.',
    },
    { type: 'heading', text: 'A count that grew' },
    {
      type: 'paragraph',
      text: 'There are 400 customers. Join them to their subscriptions and count the rows.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) AS rows_out',
        'FROM customers c JOIN subscriptions s ON s.customer_id = c.id',
      ],
    },
    { type: 'table', headers: ['rows_out'], rows: [['450']] },
    {
      type: 'paragraph',
      text: 'Four hundred and fifty, from a table of four hundred. Nobody was added to the database.',
    },
    {
      type: 'paragraph',
      text: 'A join returns one row per matching pair. A customer with two subscriptions matches twice, so they appear twice.',
    },
    {
      type: 'paragraph',
      text: 'Eighty-eight customers have two, which is the 50 extra rows plus the 38 who have none and were dropped.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) AS rows_out, count(DISTINCT c.id) AS real_customers',
        'FROM customers c JOIN subscriptions s ON s.customer_id = c.id',
      ],
    },
    { type: 'table', headers: ['rows_out', 'real_customers'], rows: [['450', '362']] },
    {
      type: 'paragraph',
      text: 'Neither number is 400. The rows grew and the customers shrank, at the same time, in one query.',
    },
    { type: 'heading', text: 'Where it becomes a wrong report' },
    {
      type: 'paragraph',
      text: 'Count the tickets, having joined through customers to their subscriptions. The subscription is not used for anything; somebody added it for a column they later removed.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) AS tickets',
        'FROM tickets t',
        'JOIN customers c ON c.id = t.customer_id',
        'JOIN subscriptions s ON s.customer_id = c.id',
      ],
    },
    { type: 'table', headers: ['tickets'], rows: [['985']] },
    {
      type: 'paragraph',
      text: 'There are 900 tickets. This says 985, and 985 is a number a person would put in an email.',
    },
    { type: 'terminal', lines: ['SELECT count(*) AS tickets FROM tickets'] },
    { type: 'table', headers: ['tickets'], rows: [['900']] },
    {
      type: 'paragraph',
      text: 'The damage runs both ways at once. Tickets from customers with no subscription were dropped, and tickets from customers with two were counted twice.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) AS rows_out, count(DISTINCT t.id) AS real_tickets',
        'FROM tickets t',
        'JOIN customers c ON c.id = t.customer_id',
        'JOIN subscriptions s ON s.customer_id = c.id',
      ],
    },
    { type: 'table', headers: ['rows_out', 'real_tickets'], rows: [['985', '816']] },
    {
      type: 'paragraph',
      text: 'Eight hundred and sixteen tickets survived, and they produced 985 rows. The reported figure is wrong twice over.',
    },
    {
      type: 'note',
      text: 'Nothing warned about any of this. The query is valid, the join condition is correct, and the table it joined to was not even used. An unused join is not free.',
    },
    { type: 'heading', text: 'When it is safe' },
    {
      type: 'paragraph',
      text: 'Joins do not always multiply, and treating them as though they do is its own mistake.',
    },
    {
      type: 'paragraph',
      text: 'An invoice has exactly one subscription, and a subscription has exactly one customer. Following that chain adds no rows.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT sum(i.amount) AS billed',
        'FROM invoices i',
        'JOIN subscriptions s ON s.id = i.subscription_id',
        'JOIN customers c ON c.id = s.customer_id',
      ],
    },
    { type: 'table', headers: ['billed'], rows: [['142927']] },
    {
      type: 'paragraph',
      text: 'That is the same total as `SELECT sum(amount) FROM invoices`, which is what makes it trustworthy.',
    },
    {
      type: 'paragraph',
      text: 'The direction is the rule. Joining towards the table a pointer points at is safe, because there is exactly one row waiting. Joining the other way, from the one to the many, is where rows multiply.',
    },
    { type: 'heading', text: 'The join with no condition' },
    {
      type: 'paragraph',
      text: 'The extreme case is leaving the condition out. Every row is then paired with every row.',
    },
    { type: 'terminal', lines: ['SELECT count(*) AS rows_out FROM plans, agents'] },
    { type: 'table', headers: ['rows_out'], rows: [['48']] },
    {
      type: 'paragraph',
      text: 'Four plans, twelve agents, forty-eight rows, and no relationship between any pair of them.',
    },
    {
      type: 'paragraph',
      text: 'On four hundred customers and nine hundred tickets that is 360,000 rows. Comma-separated tables are how it happens by accident.',
    },
    { type: 'heading', text: 'How to not do this' },
    {
      type: 'paragraph',
      text: 'One habit is enough, and it takes seconds. Count the rows before and after adding a join.',
    },
    {
      type: 'paragraph',
      text: 'If the count changed, ask why, and be able to say the answer out loud. Fewer rows means something was dropped and you may want a `LEFT JOIN`. More rows means something matched twice.',
    },
    {
      type: 'paragraph',
      text: 'The second check is `count(DISTINCT ...)` on the thing you are counting. When it disagrees with `count(*)`, the join multiplied.',
    },
    {
      type: 'paragraph',
      text: 'Do this every time and the most expensive mistake in analyst SQL stops being available to you.',
    },
  ],
  commands: [
    {
      command: 'count(DISTINCT t.id)',
      description: 'How many real rows survived, whatever the join did to the row count.',
    },
    {
      command: 'FROM a, b',
      description: 'Every row paired with every row. Almost always a mistake.',
    },
  ],
  drills: [
    {
      id: 'see-the-growth',
      prompt:
        'From `customers` and `subscriptions`, return how many rows a plain join produces, named `rows_out`. Use `c` and `s`.',
      answer:
        'SELECT count(*) AS rows_out FROM customers c JOIN subscriptions s ON s.customer_id = c.id',
      accept: [
        sqlPattern(
          'SELECT count(*) AS rows_out FROM customers c JOIN subscriptions s ON s.customer_id = c.id',
        ),
      ],
      reject: [
        'SELECT count(*) AS rows_out FROM customers c LEFT JOIN subscriptions s ON s.customer_id = c.id',
        'SELECT count(*) AS rows_out FROM customers',
      ],
      explain: 'More rows out than the table started with, and no error to tell you.',
    },
    {
      id: 'count-the-real-ones',
      prompt:
        'Same join. Return how many different customers are actually in it, named `real_customers`. Use `c` and `s`.',
      answer:
        'SELECT count(DISTINCT c.id) AS real_customers FROM customers c JOIN subscriptions s ON s.customer_id = c.id',
      accept: [
        sqlPattern(
          'SELECT count(DISTINCT c.id) AS real_customers FROM customers c JOIN subscriptions s ON s.customer_id = c.id',
        ),
      ],
      reject: [
        'SELECT count(c.id) AS real_customers FROM customers c JOIN subscriptions s ON s.customer_id = c.id',
        'SELECT count(*) AS real_customers FROM customers c JOIN subscriptions s ON s.customer_id = c.id',
      ],
      hint: '`DISTINCT` goes inside the brackets, on the id of the thing you are counting.',
      explain: '362, against 450 rows. The gap is the duplication, made visible.',
    },
    {
      id: 'the-inflated-count',
      prompt:
        'From `tickets`, `customers` and `subscriptions`, return the inflated ticket count, named `tickets`. Use `t`, `c` and `s`.',
      answer:
        'SELECT count(*) AS tickets FROM tickets t JOIN customers c ON c.id = t.customer_id JOIN subscriptions s ON s.customer_id = c.id',
      accept: [
        sqlPattern(
          'SELECT count(*) AS tickets FROM tickets t JOIN customers c ON c.id = t.customer_id JOIN subscriptions s ON s.customer_id = c.id',
        ),
      ],
      reject: [
        'SELECT count(*) AS tickets FROM tickets t JOIN customers c ON c.id = t.customer_id',
        'SELECT count(*) AS tickets FROM tickets',
      ],
      explain: '985 where the truth is 900, produced by a join whose table is never used.',
    },
    {
      id: 'safe-chain',
      prompt:
        'From `invoices`, `subscriptions` and `customers`, return the total `i.amount`, named `billed`. Use `i`, `s` and `c`.',
      answer:
        'SELECT sum(i.amount) AS billed FROM invoices i JOIN subscriptions s ON s.id = i.subscription_id JOIN customers c ON c.id = s.customer_id',
      accept: [
        sqlPattern(
          'SELECT sum(i.amount) AS billed FROM invoices i JOIN subscriptions s ON s.id = i.subscription_id JOIN customers c ON c.id = s.customer_id',
        ),
      ],
      reject: [
        'SELECT sum(i.amount) AS billed FROM invoices i JOIN subscriptions s ON s.customer_id = i.id JOIN customers c ON c.id = s.customer_id',
      ],
      explain:
        'Every step goes towards the table a pointer points at, so the total matches the invoices table exactly.',
    },
  ],
  lab: {
    brief:
      'Catch a join in the act. Establish the truth first, then watch a harmless-looking extra table change the answer, then prove what it did.',
    objectives: [
      {
        id: 'the-truth',
        text: 'Return how many rows are in `tickets`',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 900),
      },
      {
        id: 'still-the-truth',
        text: 'Join `tickets` to `customers` and count again, seeing that it has not changed',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 900),
      },
      {
        id: 'the-damage',
        text: 'Add a join to `subscriptions` on the customer, and count again',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 985),
      },
      {
        id: 'prove-it',
        text: 'On that same query, return the row count and the number of different tickets side by side, named `rows_out` and `real_tickets`',
        check: ({ result }) =>
          succeeded(result) &&
          columnsAre(result, ['rows_out', 'real_tickets']) &&
          rowsAre(result, [{ rows_out: 985, real_tickets: 816 }]),
      },
      {
        id: 'the-safe-one',
        text: 'Now the other direction: return the total invoice `amount` joined through `subscriptions` to `customers`',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 1) && answerIs(result, 142927),
      },
    ],
    solution: [
      'SELECT count(*) FROM tickets',
      'SELECT count(*) FROM tickets t JOIN customers c ON c.id = t.customer_id',
      'SELECT count(*) FROM tickets t JOIN customers c ON c.id = t.customer_id JOIN subscriptions s ON s.customer_id = c.id',
      'SELECT count(*) AS rows_out, count(DISTINCT t.id) AS real_tickets FROM tickets t JOIN customers c ON c.id = t.customer_id JOIN subscriptions s ON s.customer_id = c.id',
      'SELECT sum(i.amount) FROM invoices i JOIN subscriptions s ON s.id = i.subscription_id JOIN customers c ON c.id = s.customer_id',
    ],
  },
  quiz: [
    {
      id: 'why-rows-grow',
      question: 'A join to a second table returns more rows than the first table has. Why?',
      options: [
        'The second table added rows to the first',
        'The join condition is wrong',
        'A `LEFT JOIN` was needed',
        'Some rows in the first table matched more than one row in the second',
      ],
      answer: 3,
      explain: 'One row per matching pair. Two matches means two rows, and nothing announces it.',
    },
    {
      id: 'the-worst-part',
      question: 'What makes a multiplying join dangerous?',
      options: [
        'It is slow',
        'It returns an error that is hard to read',
        'It succeeds, and the wrong number looks reasonable',
        'It changes the data in the table',
      ],
      answer: 2,
      explain: 'Everything that fails loudly gets fixed. This does not fail.',
    },
    {
      id: 'which-direction',
      question: 'Which join is safe from multiplying?',
      options: [
        'Any join with a correct `ON` condition',
        'Joining towards the table a foreign key points at, where exactly one row waits',
        'Any `LEFT JOIN`',
        'Any join between three tables',
      ],
      answer: 1,
      explain:
        'From the many to the one adds no rows. From the one to the many is where they appear.',
    },
    {
      id: 'the-check',
      question: 'You have joined three tables and are about to report a count. What do you check?',
      options: [
        'That the query returns without an error',
        'That the column names are right',
        'That `count(*)` and `count(DISTINCT id)` agree, and that the row count did not change unexpectedly',
        'That the tables are in alphabetical order',
      ],
      answer: 2,
      explain: 'Two numbers, a few seconds, and the most expensive mistake in analyst SQL is gone.',
    },
    {
      id: 'no-condition',
      question: 'What does `FROM plans, agents` with no condition return?',
      options: [
        'An error',
        'Only the rows that happen to share an id',
        'Every plan paired with every agent',
        'The plans table only',
      ],
      answer: 2,
      explain:
        'Four plans and twelve agents give 48 unrelated rows. On real tables it is far worse.',
    },
  ],
  recap: {
    points: [
      'A join returns one row per matching pair, so a row matching twice appears twice.',
      'A joined result can lose rows and duplicate rows in the same query.',
      'None of this produces an error, and the wrong number looks reasonable.',
      'Joining towards the table a pointer points at is safe. The other direction multiplies.',
      'Check the row count before and after, and compare `count(*)` with `count(DISTINCT id)`.',
    ],
    homework:
      'Take the query for total billed per country and add a join to `tickets` on the customer. Watch the totals change, then say precisely which customers caused it and by how much.',
  },
});
