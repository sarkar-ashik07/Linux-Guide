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
 * The first query whose answer is a number rather than a list.
 *
 * `COUNT(*)` and `COUNT(column)` are two different questions, and the gap
 * between them is Chapter 2 lesson 4 arriving with consequences. A learner who
 * thinks the brackets are decoration will one day report 728 where the answer
 * was 900, and nothing will tell them.
 *
 * `AS` is reintroduced here rather than assumed. It was taught in Chapter 1 on
 * a plain column, and this is the first time the default name is genuinely
 * unusable — `count(*)` as a column heading is not a word anybody wants in a
 * report.
 */
export default defineSqlLesson({
  slug: 'counting-rows',
  title: 'Counting rows',
  summary:
    'Use COUNT to answer with a number, and learn why COUNT(*) and COUNT(column) give different answers.',
  minutes: 9,
  objectives: [
    'Return a count instead of a list of rows',
    'Tell COUNT(*) apart from COUNT(column)',
    'Count how many different values a column holds',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Every query so far handed back rows. Often the question is not "which ones" but "how many".',
    },
    {
      type: 'paragraph',
      text: '`COUNT(*)` answers that. It reads the rows and returns one number.',
    },
    { type: 'terminal', lines: ['SELECT count(*) FROM customers'] },
    { type: 'table', headers: ['count(*)'], rows: [['400']] },
    {
      type: 'paragraph',
      text: 'One row, one column. The column is named after what you typed, which is not a heading anybody wants in a report.',
    },
    { type: 'paragraph', text: '`AS` renames it, exactly as it did on a plain column.' },
    { type: 'terminal', lines: ['SELECT count(*) AS customers FROM customers'] },
    { type: 'table', headers: ['customers'], rows: [['400']] },
    {
      type: 'paragraph',
      text: 'Get into the habit now. A count with no name is unreadable the moment there are two of them.',
    },
    { type: 'heading', text: 'Counting some of the rows' },
    {
      type: 'paragraph',
      text: '`WHERE` still does what it did. It decides which rows exist, and `COUNT` counts what is left.',
    },
    {
      type: 'terminal',
      lines: ["SELECT count(*) AS urgent FROM tickets WHERE priority = 'urgent'"],
    },
    { type: 'table', headers: ['urgent'], rows: [['82']] },
    {
      type: 'paragraph',
      text: 'Eighty-two urgent tickets, out of nine hundred. The count describes the filtered table, not the whole one.',
    },
    { type: 'heading', text: 'Two different questions' },
    {
      type: 'paragraph',
      text: 'You can put a column name inside the brackets instead of the star. It is not the same question.',
    },
    {
      type: 'terminal',
      lines: ['SELECT count(*) AS tickets, count(agent_id) AS assigned FROM tickets'],
    },
    { type: 'table', headers: ['tickets', 'assigned'], rows: [['900', '728']] },
    {
      type: 'paragraph',
      text: '`COUNT(*)` counts rows. `COUNT(agent_id)` counts the rows where that box is not empty.',
    },
    {
      type: 'paragraph',
      text: 'The gap is the answer to a question nobody asked out loud: 172 tickets have nobody working on them.',
    },
    {
      type: 'note',
      text: 'This is the empty box from Chapter 2, arriving with consequences. `COUNT(column)` skips the empties silently, and a report built on it is short by however many there were.',
    },
    {
      type: 'paragraph',
      text: 'When you want to know how many rows there are, use the star. It cannot be thrown off by an empty box.',
    },
    { type: 'heading', text: 'Counting the different values' },
    {
      type: 'paragraph',
      text: '`DISTINCT` goes inside the brackets too, and asks how many different values a column holds.',
    },
    {
      type: 'terminal',
      lines: ['SELECT count(*) AS tickets, count(DISTINCT customer_id) AS customers FROM tickets'],
    },
    { type: 'table', headers: ['tickets', 'customers'], rows: [['900', '330']] },
    {
      type: 'paragraph',
      text: 'Nine hundred tickets came from three hundred and thirty customers. That is a fact about the business, from one query.',
    },
    {
      type: 'paragraph',
      text: 'Three counts, three questions. How many rows, how many rows with something in that box, how many different values in it.',
    },
  ],
  commands: [
    { command: 'count(*)', description: 'How many rows. Empty boxes make no difference.' },
    { command: 'count(column)', description: 'How many rows where that column is not empty.' },
    {
      command: 'count(DISTINCT column)',
      description: 'How many different values that column holds.',
    },
    { command: 'AS', description: 'Names the result column. A count without one is unreadable.' },
  ],
  drills: [
    {
      id: 'count-all-tickets',
      prompt: 'From `tickets`, return the number of rows, named `tickets`.',
      answer: 'SELECT count(*) AS tickets FROM tickets',
      accept: [sqlPattern('SELECT count(*) AS tickets FROM tickets')],
      reject: [
        'SELECT count(*) FROM tickets',
        'SELECT count(tickets) FROM tickets',
        'SELECT * FROM tickets',
      ],
      hint: 'The star counts rows, and `AS` gives the answer a name.',
      explain: 'A count with no name comes back as `count(*)`, which no report should print.',
    },
    {
      id: 'count-with-where',
      prompt: 'From `customers`, return how many are `churned`, named `churned`.',
      answer: "SELECT count(*) AS churned FROM customers WHERE status = 'churned'",
      accept: [sqlPattern("SELECT count(*) AS churned FROM customers WHERE status = 'churned'")],
      reject: [
        "SELECT count(*) FROM customers WHERE status = 'churned'",
        "SELECT count(status) AS churned FROM customers WHERE status = 'churned'",
        'SELECT count(*) AS churned FROM customers',
      ],
      explain: '`WHERE` decides which rows exist. `COUNT` counts whatever survived it.',
    },
    {
      id: 'count-not-empty',
      prompt:
        'From `subscriptions`, return how many have been cancelled, named `cancelled`. Count the column that holds the cancellation date.',
      answer: 'SELECT count(cancelled_at) AS cancelled FROM subscriptions',
      accept: [sqlPattern('SELECT count(cancelled_at) AS cancelled FROM subscriptions')],
      reject: [
        'SELECT count(*) AS cancelled FROM subscriptions',
        'SELECT count(DISTINCT cancelled_at) AS cancelled FROM subscriptions',
      ],
      hint: 'A cancelled subscription is one where the box is not empty.',
      explain:
        'Naming the column is what makes the empties drop out. The star would have counted all 450.',
    },
    {
      id: 'count-distinct-team',
      prompt: 'From `agents`, return how many different `team` values there are, named `teams`.',
      answer: 'SELECT count(DISTINCT team) AS teams FROM agents',
      accept: [sqlPattern('SELECT count(DISTINCT team) AS teams FROM agents')],
      reject: [
        'SELECT count(team) AS teams FROM agents',
        'SELECT DISTINCT count(team) AS teams FROM agents',
        'SELECT count(*) AS teams FROM agents',
      ],
      explain:
        '`DISTINCT` belongs inside the brackets. Outside them it removes duplicate answers, and there is only one answer.',
    },
  ],
  lab: {
    brief:
      'Three numbers about the ticket queue. The third one is the difference between the first two, and it is the number worth reporting.',
    objectives: [
      {
        id: 'how-many-tickets',
        text: 'Return how many rows are in `tickets`',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 900),
      },
      {
        id: 'how-many-resolved',
        text: 'Return how many tickets have been resolved, by counting the column that holds the date',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 765),
      },
      {
        id: 'both-at-once',
        text: 'Return both numbers side by side, named `tickets` and `resolved`',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 1) &&
          columnsAre(result, ['tickets', 'resolved']) &&
          rowsAre(result, [{ tickets: 900, resolved: 765 }]),
      },
    ],
    solution: [
      'SELECT count(*) FROM tickets',
      'SELECT count(resolved_at) FROM tickets',
      'SELECT count(*) AS tickets, count(resolved_at) AS resolved FROM tickets',
    ],
  },
  quiz: [
    {
      id: 'star-versus-column',
      question:
        'A table has 500 rows. 60 of them have nothing in `closed_at`. What does `count(closed_at)` return?',
      options: ['500', '440', '60', 'An error, because the column has empty values'],
      answer: 1,
      explain: 'Naming a column counts the rows where that box is filled, and 60 of them are not.',
    },
    {
      id: 'which-counts-rows',
      question: 'You want the number of rows, whatever the columns hold. Which do you write?',
      options: ['`count(id)`', '`count(DISTINCT id)`', '`count(1000)`', '`count(*)`'],
      answer: 3,
      explain: 'The star asks about rows, so no empty box can make the answer wrong.',
    },
    {
      id: 'distinct-inside',
      question: 'Where does `DISTINCT` go when you want the number of different values?',
      options: [
        'Inside the brackets: `count(DISTINCT column)`',
        'Before the count: `DISTINCT count(column)`',
        'At the end of the query',
        'It cannot be combined with a count',
      ],
      answer: 0,
      explain:
        'Outside the brackets it would remove duplicate answers, and a count returns one answer.',
    },
    {
      id: 'count-shape',
      question: 'How many rows does `SELECT count(*) FROM tickets` return?',
      options: ['One for every ticket', 'One', 'None', 'One for every column'],
      answer: 1,
      explain: 'A count folds the whole table into a single row holding a single number.',
    },
  ],
  recap: {
    points: [
      '`count(*)` returns one row holding the number of rows.',
      '`count(column)` skips the rows where that box is empty, so it can be smaller.',
      '`count(DISTINCT column)` returns how many different values the column holds.',
      '`WHERE` runs first, so a count describes the filtered rows.',
      'Name every count with `AS`. The default heading is the text you typed.',
    ],
    homework:
      'Run `SELECT count(*), count(paid_at) FROM invoices` and work out what the difference means. Then write a second query, using `WHERE`, that returns the same difference as a single number.',
  },
});
