import { defineSqlLesson } from '../../../authoring';
import { errorMentions, failed, rowsAreInOrder, sqlPattern, succeeded } from '../../../sql-checks';

/**
 * The lesson that stops people giving up in week one.
 *
 * The direct parallel of "When you get stuck" in Linux Chapter 1, and it exists
 * for the same reason: a beginner who cannot read `no such column: naem`
 * concludes the tool is broken rather than the query.
 *
 * It ends on the query that does not fail, because by this point the learner
 * has met three messages that tell them something is wrong, and the worst case
 * in SQL is the one that says nothing at all.
 */
export default defineSqlLesson({
  slug: 'when-a-query-goes-wrong',
  title: 'When a query goes wrong',
  summary:
    'Read the three error messages SQLite gives beginners, fix each one, and meet the mistake that produces no error at all.',
  minutes: 9,
  objectives: [
    'Read an error message and say which part of the query is wrong',
    'Fix a misspelled table, column or keyword',
    'Recognise a query that succeeds and still answers the wrong question',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You will write far more broken queries than working ones. That is normal, and it stays normal for the rest of your career.',
    },
    {
      type: 'paragraph',
      text: 'The good news is that SQLite tells you what it could not understand. Nearly every message a beginner sees is one of three.',
    },
    { type: 'heading', text: 'A column that does not exist' },
    { type: 'terminal', lines: ['SELECT naem FROM customers'] },
    { type: 'terminal', caption: 'The error', lines: ['no such column: naem'] },
    {
      type: 'paragraph',
      text: 'The message names the thing it could not find. `naem` is a typo for `name`.',
    },
    {
      type: 'paragraph',
      text: 'It can also mean the column is real but lives in another table. Both look the same from here.',
    },
    { type: 'heading', text: 'A table that does not exist' },
    { type: 'terminal', lines: ['SELECT * FROM customer'] },
    { type: 'terminal', caption: 'The error', lines: ['no such table: customer'] },
    {
      type: 'paragraph',
      text: 'The table is `customers`, with an s. Singular and plural names are the most common version of this mistake.',
    },
    {
      type: 'note',
      text: 'Notice which noun the message uses. "No such column" means the table was found and the name after `SELECT` was not. "No such table" means it never got that far. The noun tells you where to look.',
    },
    { type: 'heading', text: 'A word it does not know' },
    { type: 'terminal', lines: ['SELCT * FROM customers'] },
    { type: 'terminal', caption: 'The error', lines: ['near "SELCT": syntax error'] },
    {
      type: 'paragraph',
      text: '`near` is the useful part. It points at the first thing the database could not make sense of.',
    },
    {
      type: 'paragraph',
      text: 'The real mistake is often just before what `near` names. The database reads left to right and complains at the point it gives up.',
    },
    { type: 'heading', text: 'The one that does not fail' },
    {
      type: 'paragraph',
      text: 'All three messages above are help. This next query gets none, and it is the one to watch for.',
    },
    { type: 'terminal', lines: ['SELECT company country FROM customers LIMIT 2'] },
    {
      type: 'table',
      headers: ['country'],
      rows: [['Everline Logistics'], ['Westford Foods']],
    },
    {
      type: 'paragraph',
      text: 'The comma is missing. So the database read `country` as an alias for `company`, exactly as if `AS` had been written.',
    },
    {
      type: 'paragraph',
      text: 'One column came back, headed `country`, holding company names. No error, no warning, and a heading that says the opposite of what is underneath.',
    },
    {
      type: 'warning',
      text: 'A query that runs is not a query that is right. This is the single most useful habit in SQL: read the result and ask whether it is the shape you expected.',
    },
    {
      type: 'paragraph',
      text: 'Two columns were asked for and one came back. That alone was enough to catch it.',
    },
    { type: 'heading', text: 'What to do when you are stuck' },
    {
      type: 'list',
      ordered: true,
      items: [
        'Read the message. It names a column, a table, or a word.',
        'If it names a column, check the spelling and check you are reading the right table.',
        'If it names a table, run `SELECT * FROM` that table on its own.',
        'If it says `near`, look at that word and the one before it.',
        'If there is no message, count the columns and rows and ask whether that is what you expected.',
      ],
    },
  ],
  commands: [],
  drills: [
    {
      id: 'fix-the-table-name',
      prompt: '`SELECT * FROM agent` returns `no such table: agent`. Write the query that works.',
      answer: 'SELECT * FROM agents',
      accept: [sqlPattern('SELECT * FROM agents')],
      reject: ['SELECT * FROM agent', 'SELECT * FROM customers'],
      hint: 'Every table in this database is named in the plural.',
      explain:
        'Getting the plural wrong is the most common error of the three, and the fastest to fix once you can read the message.',
    },
    {
      id: 'fix-the-column-name',
      prompt:
        '`SELECT nmae FROM plans` returns `no such column: nmae`. Write the query that works.',
      answer: 'SELECT name FROM plans',
      accept: [sqlPattern('SELECT name FROM plans')],
      reject: ['SELECT nmae FROM plans', 'SELECT * FROM plans', 'SELECT name FROM agents'],
      explain:
        'The message named a column, so the table was fine. That is why the noun in the message is worth reading.',
    },
    {
      id: 'fix-the-missing-comma',
      prompt:
        'Someone wrote `SELECT name monthly_price FROM plans` and got one column headed `monthly_price` holding plan names. Write what they meant.',
      answer: 'SELECT name, monthly_price FROM plans',
      accept: [sqlPattern('SELECT name, monthly_price FROM plans')],
      reject: [
        'SELECT name monthly_price FROM plans',
        'SELECT * FROM plans',
        'SELECT monthly_price, name FROM plans',
      ],
      hint: 'Nothing is misspelled. Something is missing between the two names.',
      explain:
        'Without the comma the second name becomes an alias. The query runs, which is what makes this worse than an error.',
    },
  ],
  lab: {
    brief:
      'Break a query on purpose, twice, and read what comes back each time. Then write the query that was meant all along. Errors here cost nothing, which is the point of meeting them now.',
    objectives: [
      {
        id: 'provoke-no-such-table',
        text: 'Run a query against a table that does not exist, and read the message',
        check: ({ result }) => failed(result) && errorMentions(result, 'no such table'),
      },
      {
        id: 'provoke-no-such-column',
        text: 'Run a query asking a real table for a column it does not have',
        check: ({ result }) => failed(result) && errorMentions(result, 'no such column'),
      },
      {
        id: 'get-it-right',
        text: 'Return the `name` and `team` of the agent hired earliest, both columns',
        check: ({ result }) =>
          succeeded(result) &&
          rowsAreInOrder(result, [{ name: 'Tomas Lindqvist', team: 'Technical' }]),
      },
    ],
    solution: [
      'SELECT * FROM agent',
      'SELECT joined FROM agents',
      'SELECT name, team FROM agents ORDER BY hired_at LIMIT 1',
    ],
    solutionMayFail: true,
  },
  quiz: [
    {
      id: 'which-noun',
      question: 'A query returns `no such column: naem`. What does that tell you?',
      options: [
        'The table was found, and the name after `SELECT` was not',
        'The table does not exist',
        'The database is not running',
        'The query is missing a semicolon',
      ],
      answer: 0,
      explain:
        'It got as far as the table. The noun in the message is what tells you which half of the query to look at.',
    },
    {
      id: 'what-near-means',
      question: 'What is `near "SELCT": syntax error` pointing at?',
      options: [
        'The last word of the query',
        'A column that is spelled wrong',
        'The first thing the database could not make sense of',
        'A missing table',
      ],
      answer: 2,
      explain:
        'It reads left to right and stops where it gives up. The real mistake is sometimes the word just before.',
    },
    {
      id: 'no-error-worse',
      question: 'Why is `SELECT company country FROM customers` more dangerous than a typo?',
      options: [
        'It deletes the column',
        'It is slower to run',
        'It only works on SQLite',
        'It runs, returns one column, and heads it with a name that does not describe the values',
      ],
      answer: 3,
      explain:
        'The missing comma turns the second name into an alias. Nothing warns you, so the only defence is reading the result.',
    },
    {
      id: 'first-check',
      question: 'Your query ran and gave you rows. What is the first thing worth checking?',
      options: [
        'Whether you got the number of columns and rows you expected',
        'Whether the query is under one line',
        'Whether you used capitals for the keywords',
        'Whether the semicolon is there',
      ],
      answer: 0,
      explain:
        'The shape of the answer is the cheapest check there is, and it catches the mistakes that produce no error.',
    },
  ],
  recap: {
    points: [
      '`no such column` means the table was found and the column name was not.',
      '`no such table` means it never got as far as the columns.',
      '`near "..."` points at the first word the database could not make sense of.',
      'A missing comma turns a column name into an alias, and produces no error at all.',
      'A query that runs is not a query that is right. Check the shape of what came back.',
    ],
    homework:
      'Take a query you wrote in the last lesson and break it four different ways, one at a time. Write down each message you get, and which word in the query it was pointing at.',
  },
});
