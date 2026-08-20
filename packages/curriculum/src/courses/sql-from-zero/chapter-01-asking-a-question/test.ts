import type { SqlChapterTestInput } from '../../../authoring';
import {
  columnsAreInOrder,
  isSortedBy,
  rowCountIs,
  rowsAreInOrder,
  sqlPattern,
  succeeded,
} from '../../../sql-checks';

/**
 * The gate at the end of Chapter 1.
 *
 * Every item asks a Chapter 1 idea a different way from the lesson that taught
 * it. The lessons drilled `SELECT` by naming the table; the test shows a broken
 * query and asks what the database did with it.
 *
 * The terminal stage says what must be true and never how, and its three goals
 * narrow the same table before moving to another — so it cannot be passed by
 * running three unrelated queries from memory.
 */
const test: SqlChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'defensible-order',
      question: 'Which of these returns rows in an order you can explain to somebody else?',
      options: [
        'SELECT company FROM customers LIMIT 20',
        'SELECT company FROM customers',
        'SELECT company FROM customers ORDER BY company LIMIT 20',
        'SELECT * FROM customers LIMIT 20',
      ],
      answer: 2,
      explain:
        'Only the sorted one chose its rows. The others return rows the query never picked, so the answer cannot be defended.',
    },
    {
      kind: 'command',
      id: 'test-select-all-tickets',
      prompt: 'Return every column of every row in the `tickets` table.',
      answer: 'SELECT * FROM tickets',
      accept: [sqlPattern('SELECT * FROM tickets')],
      reject: ['SELECT * FROM ticket', 'SELECT tickets', 'SELECT * FROM customers'],
      explain: 'The first query to run against an unfamiliar table, and the one you type most.',
    },
    {
      kind: 'quiz',
      id: 'read-the-noun',
      question: 'A query returns `no such table: ticket`. Which is true?',
      options: [
        'The database never got as far as looking at any column',
        'The column name is misspelled',
        'The table exists but is empty',
        'A comma is missing',
      ],
      answer: 0,
      explain:
        'The noun in the message says how far it got. Naming a table it cannot find, it stops before columns matter.',
    },
    {
      kind: 'command',
      id: 'test-alias-hired',
      prompt: 'From `agents`, return the `hired_at` column under the heading `start_date`.',
      answer: 'SELECT hired_at AS start_date FROM agents',
      accept: [sqlPattern('SELECT hired_at AS start_date FROM agents')],
      reject: [
        'SELECT start_date FROM agents',
        'SELECT hired_at FROM agents',
        'SELECT start_date AS hired_at FROM agents',
      ],
      explain: 'The real column comes first. `AS` renames what is on its left.',
    },
    {
      kind: 'quiz',
      id: 'one-column-back',
      question:
        'You named two columns after `SELECT` and one came back, headed with the second name. What happened?',
      options: [
        'The first column was empty so it was dropped',
        'The table only has one column',
        'You are not allowed two columns without `AS`',
        'The comma between them is missing, so the second name became an alias',
      ],
      answer: 3,
      explain:
        'It runs and returns a heading that does not describe the values. Counting the columns is what catches it.',
    },
    {
      kind: 'command',
      id: 'test-recent-customers',
      prompt:
        'From `customers`, return the `company` of the three most recent to sign up. The column for when they joined is `signup_date`.',
      answer: 'SELECT company FROM customers ORDER BY signup_date DESC LIMIT 3',
      accept: [sqlPattern('SELECT company FROM customers ORDER BY signup_date DESC LIMIT 3')],
      reject: [
        'SELECT company FROM customers LIMIT 3',
        'SELECT company FROM customers ORDER BY signup_date LIMIT 3',
        'SELECT company FROM customers ORDER BY company DESC LIMIT 3',
      ],
      explain:
        'Most recent is the largest date, so the sort goes downwards. Sorting upwards would answer the opposite question.',
    },
    {
      kind: 'quiz',
      id: 'width-not-height',
      question:
        'A table has six columns and 900 rows. You ask for two of the columns. What comes back?',
      options: [
        'Two columns and 900 rows',
        'Two columns and two rows',
        'Six columns and 900 rows',
        'Two columns, and the number of rows depends on the columns chosen',
      ],
      answer: 0,
      explain:
        'Choosing columns sets the width of the answer. Only a filter or a cap changes the height.',
    },
  ],
  lab: {
    brief:
      'Three results. Nothing here says which words to use — only what must be true when you are finished.',
    objectives: [
      {
        id: 'agents-by-hire-date',
        text: 'Every agent, showing name and team, longest-serving first',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 12) && result.columns.length === 2,
      },
      {
        id: 'two-newest-agents',
        text: 'Only the two most recently hired agents, with the name column headed `agent`',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 2) &&
          rowsAreInOrder(result, [{ agent: 'Jonah Adeyemi' }, { agent: 'Ingrid Moltke' }]),
      },
      {
        id: 'plans-by-price',
        text: 'Every plan, dearest first, with the columns headed `tier` and `price`',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 4) &&
          columnsAreInOrder(result, ['tier', 'price']) &&
          isSortedBy(result, 'price', 'desc'),
      },
    ],
    solution: [
      'SELECT name, team FROM agents ORDER BY hired_at',
      'SELECT name AS agent FROM agents ORDER BY hired_at DESC LIMIT 2',
      'SELECT name AS tier, monthly_price AS price FROM plans ORDER BY monthly_price DESC',
    ],
  },
};

export default test;
