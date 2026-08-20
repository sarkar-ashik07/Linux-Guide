import { defineSqlLesson } from '../../../authoring';
import { rowCountIs, rowsAreInOrder, sqlPattern, succeeded } from '../../../sql-checks';

/**
 * `DISTINCT`, and the duplicate the learner did not expect.
 *
 * The fixture holds country values with trailing spaces on purpose, so
 * `DISTINCT country` returns 23 values for 16 countries. That is explained
 * here rather than deferred: the learner can see the cause immediately, and
 * rule 9 only allows a forward reference to a *capability* they do not have
 * yet. Cleaning the data is Chapter 9. Understanding why it is dirty is now.
 */
export default defineSqlLesson({
  slug: 'the-same-row-twice',
  title: 'The same row twice',
  summary:
    'Use DISTINCT to see the values a column actually holds, and find out why two values that look identical are counted separately.',
  minutes: 8,
  objectives: [
    'List the values a column actually holds with `DISTINCT`',
    'Apply `DISTINCT` across more than one column',
    'Explain why two values that look the same can be counted twice',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Before filtering a column, it helps to know what is in it. Four hundred customers have a status, but only a few different ones.',
    },
    {
      type: 'paragraph',
      text: '`DISTINCT` removes repeated rows from the result, leaving one of each.',
    },
    { type: 'terminal', lines: ['SELECT DISTINCT status FROM customers ORDER BY status'] },
    {
      type: 'table',
      headers: ['status'],
      rows: [['active'], ['churned'], ['trial']],
    },
    {
      type: 'paragraph',
      text: 'Three rows from four hundred. That is the whole vocabulary of the column, and now you know what you can filter on.',
    },
    {
      type: 'note',
      text: 'This is the first thing to run against a column you have never used. Guessing that a status might be `cancelled` and getting no rows tells you nothing about whether you guessed the value or the column wrongly.',
    },
    { type: 'heading', text: 'It applies to the whole row' },
    {
      type: 'paragraph',
      text: '`DISTINCT` comes once, straight after `SELECT`, and it works on every column you asked for together.',
    },
    { type: 'terminal', lines: ['SELECT DISTINCT country, status FROM customers'] },
    {
      type: 'paragraph',
      text: 'That returns each combination that occurs, not each country and each status separately. Two rows are duplicates only when every column matches.',
    },
    {
      type: 'paragraph',
      text: 'So adding a column to a `DISTINCT` query can only give you the same number of rows or more.',
    },
    { type: 'heading', text: 'The duplicate you did not expect' },
    {
      type: 'paragraph',
      text: 'Now run the same query on the country column.',
    },
    { type: 'terminal', lines: ['SELECT DISTINCT country FROM customers ORDER BY country'] },
    {
      type: 'table',
      headers: ['country'],
      rows: [
        ['Australia'],
        ['Australia '],
        ['Brazil'],
        ['Canada'],
        ['France'],
        ['Germany'],
        ['Germany '],
        ['Germany  '],
      ],
    },
    {
      type: 'paragraph',
      text: 'That is the first eight of twenty-three rows. Australia appears twice and Germany three times.',
    },
    {
      type: 'paragraph',
      text: 'The company does not trade in three Germanys. Some rows hold `Germany` and others hold `Germany` followed by a space.',
    },
    {
      type: 'paragraph',
      text: 'A trailing space is a character like any other. Two pieces of text are the same only when every character matches, so these are different values and `DISTINCT` keeps both.',
    },
    {
      type: 'warning',
      text: "This is not a display problem. `WHERE country = 'Germany'` returns 50 rows and misses every row that carries a space.",
    },
    {
      type: 'paragraph',
      text: 'Sixteen countries are stored as twenty-three values. Somebody typed into a form and the extra spaces were never removed.',
    },
    {
      type: 'paragraph',
      text: 'Real data is like this. Chapter 9 is about finding and handling it; for now the point is that `DISTINCT` is how you notice.',
    },
    { type: 'heading', text: 'Where DISTINCT goes' },
    {
      type: 'paragraph',
      text: 'Straight after `SELECT`, before the column names. It is not a function and it takes no brackets.',
    },
    {
      type: 'paragraph',
      text: 'It runs after `WHERE`, so it removes duplicates from the rows that survived the filter, not from the whole table.',
    },
  ],
  commands: [
    {
      command: 'DISTINCT',
      description: 'Removes repeated rows from the result. Goes straight after `SELECT`.',
    },
  ],
  drills: [
    {
      id: 'distinct-one-column',
      prompt: 'From `tickets`, return each `priority` that occurs, once each.',
      answer: 'SELECT DISTINCT priority FROM tickets',
      accept: [sqlPattern('SELECT DISTINCT priority FROM tickets')],
      reject: [
        'SELECT priority FROM tickets',
        'SELECT DISTINCT(priority) FROM tickets',
        'SELECT priority DISTINCT FROM tickets',
      ],
      hint: '`DISTINCT` goes immediately after `SELECT`.',
      explain:
        'Four rows come back from nine hundred. That is the fastest way to learn what a column is allowed to hold.',
    },
    {
      id: 'distinct-two-columns',
      prompt:
        'From `agents`, return each combination of `team` and `hired_at` that occurs, once each.',
      answer: 'SELECT DISTINCT team, hired_at FROM agents',
      accept: [sqlPattern('SELECT DISTINCT team, hired_at FROM agents')],
      reject: [
        'SELECT DISTINCT team FROM agents',
        'SELECT DISTINCT team, DISTINCT hired_at FROM agents',
      ],
      explain:
        'One `DISTINCT` covers every column. Two rows are duplicates only when they match all the way across.',
    },
    {
      id: 'distinct-with-where',
      prompt:
        'From `customers`, return each `country` that occurs among customers whose `status` is `churned`, once each.',
      answer: "SELECT DISTINCT country FROM customers WHERE status = 'churned'",
      accept: [sqlPattern("SELECT DISTINCT country FROM customers WHERE status = 'churned'")],
      reject: [
        'SELECT DISTINCT country FROM customers',
        "SELECT country FROM customers WHERE status = 'churned'",
      ],
      hint: '`DISTINCT` goes after `SELECT` and `WHERE` goes after the table.',
      explain:
        'The filter runs first, so you get the countries that churned customers are in, not every country.',
    },
  ],
  lab: {
    brief:
      'Survey a column you have never filtered on, then use what you find. The second answer depends on reading the first one properly.',
    objectives: [
      {
        id: 'survey-teams',
        text: 'Return each `team` in `agents`, once each, sorted alphabetically',
        check: ({ result }) =>
          succeeded(result) &&
          rowsAreInOrder(result, [
            { team: 'Billing' },
            { team: 'Escalations' },
            { team: 'Onboarding' },
            { team: 'Technical' },
          ]),
      },
      {
        id: 'use-what-you-found',
        text: 'Return the `name` of every agent on the team that handles escalations',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 2),
      },
      {
        id: 'see-the-dirt',
        text: 'Return each `country` in `customers`, once each, and see more values than there are countries',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 23),
      },
    ],
    solution: [
      'SELECT DISTINCT team FROM agents ORDER BY team',
      "SELECT name FROM agents WHERE team = 'Escalations'",
      'SELECT DISTINCT country FROM customers',
    ],
  },
  quiz: [
    {
      id: 'where-distinct-goes',
      question: 'Where does `DISTINCT` go?',
      options: [
        'At the end of the query',
        'Straight after `SELECT`',
        'After the table name',
        'In brackets around one column',
      ],
      answer: 1,
      explain:
        'It is not a function and takes no brackets. It applies to the whole list of columns.',
    },
    {
      id: 'distinct-two-columns-effect',
      question: 'You add a second column to a `DISTINCT` query. What can happen to the row count?',
      options: [
        'It stays the same or rises',
        'It stays the same or falls',
        'It always doubles',
        'It always stays the same',
      ],
      answer: 0,
      explain:
        'More columns means more ways for two rows to differ, so fewer of them count as duplicates.',
    },
    {
      id: 'trailing-space',
      question: 'Why does `DISTINCT country` return `Germany` three times?',
      options: [
        'There are three regions of Germany in the data',
        '`DISTINCT` only removes duplicates that are next to each other',
        'The rows carry different numbers of trailing spaces, so the text differs',
        'The column is stored in three different tables',
      ],
      answer: 2,
      explain:
        'A space is a character. Two pieces of text match only when every character matches.',
    },
    {
      id: 'distinct-after-where',
      question: 'In a query with both, which runs first?',
      options: [
        '`DISTINCT`, then `WHERE`',
        'They run at the same time',
        'Whichever is written first',
        '`WHERE`, then `DISTINCT`',
      ],
      answer: 3,
      explain: 'The filter chooses the rows and `DISTINCT` removes duplicates from what survived.',
    },
  ],
  recap: {
    points: [
      '`DISTINCT` leaves one of each repeated row, and goes straight after `SELECT`.',
      'It applies to every column you asked for, not to one of them.',
      'Adding a column can only keep the row count the same or raise it.',
      'It runs after `WHERE`, on the rows that survived the filter.',
      'Two values that look identical can differ by a space, and `DISTINCT` is how you find out.',
    ],
    homework:
      'Run `SELECT DISTINCT` on three columns of a table you have not explored, one column at a time. For each one, write down whether the number of values is what you expected before you ran it.',
  },
});
