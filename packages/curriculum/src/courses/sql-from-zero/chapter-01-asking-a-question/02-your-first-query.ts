import { defineSqlLesson } from '../../../authoring';
import { columnsAre, rowCountIs, sqlPattern, succeeded } from '../../../sql-checks';

/**
 * The first query anyone runs.
 *
 * `plans` before `customers`, deliberately. It holds four rows, so the whole
 * answer fits on screen and the learner can see that every row came back. A
 * first query against a 400-row table teaches scrolling, not SQL.
 */
export default defineSqlLesson({
  slug: 'your-first-query',
  title: 'Your first query',
  summary:
    'Write your first SQL query. Learn what SELECT and FROM do, and read the rows the database hands back.',
  minutes: 8,
  objectives: [
    'Write a query that returns every row of a table',
    'Say what SELECT and FROM each do',
    'Read a result and know how many rows came back',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'A query asks for rows. The shortest useful one asks for all of them.',
    },
    {
      type: 'paragraph',
      text: 'The company sells four price tiers, kept in a table called `plans`. Here is how you ask for them.',
    },
    { type: 'terminal', lines: ['SELECT * FROM plans'] },
    { type: 'paragraph', text: 'The database answers with every row in the table.' },
    {
      type: 'table',
      headers: ['id', 'name', 'monthly_price'],
      rows: [
        ['1', 'Free', '0'],
        ['2', 'Starter', '19'],
        ['3', 'Pro', '49'],
        ['4', 'Enterprise', '199'],
      ],
    },
    { type: 'heading', text: 'The two words' },
    {
      type: 'paragraph',
      text: '`SELECT` says which columns you want. The `*` is a shortcut meaning "every column".',
    },
    {
      type: 'paragraph',
      text: '`FROM` says which table to take them from.',
    },
    {
      type: 'paragraph',
      text: 'Read it backwards and it is almost English: from the plans table, select every column.',
    },
    { type: 'heading', text: 'How many rows came back' },
    {
      type: 'paragraph',
      text: 'Four rows came back, because the table holds four. A query with no filter returns everything in the table.',
    },
    {
      type: 'paragraph',
      text: 'The console prints the count underneath the result. Read it every time. It is the fastest way to notice you asked the wrong question.',
    },
    {
      type: 'note',
      text: 'The `customers` table has 400 rows. Ask for all of them and you get all of them, which is rarely what you want. Lesson 4 shows you how to ask for a few.',
    },
    { type: 'heading', text: 'Capital letters and semicolons' },
    {
      type: 'paragraph',
      text: 'SQL does not care about capital letters in keywords. `SELECT`, `select` and `Select` all work.',
    },
    {
      type: 'paragraph',
      text: 'Most people write keywords in capitals and table names in lower case. It makes a long query easier to read. This course follows that habit and so should you.',
    },
    {
      type: 'paragraph',
      text: 'You will also see queries ending in a semicolon. It separates one statement from the next. With a single query it changes nothing, so write it or leave it out.',
    },
    { type: 'heading', text: 'Another table' },
    {
      type: 'paragraph',
      text: 'The support desk has staff, kept in `agents`. The same two words work on any table.',
    },
    { type: 'terminal', lines: ['SELECT * FROM agents'] },
    {
      type: 'table',
      headers: ['id', 'name', 'team', 'hired_at'],
      rows: [
        ['1', 'Ada Fenwick', 'Billing', '2024-07-15'],
        ['2', 'Marcus Oyelaran', 'Billing', '2024-09-02'],
        ['3', 'Priya Raghavan', 'Billing', '2025-04-14'],
        ['4', 'Tomas Lindqvist', 'Technical', '2024-06-03'],
      ],
    },
    {
      type: 'paragraph',
      text: 'That is the first four of twelve rows. The console shows the whole table when you run it.',
    },
  ],
  commands: [
    { command: 'SELECT', description: 'Says which columns you want back.' },
    { command: '*', description: 'Shorthand inside `SELECT` for every column.' },
    { command: 'FROM', description: 'Says which table to read.' },
  ],
  drills: [
    {
      id: 'select-all-plans',
      prompt: 'Ask for every column of every row in the `plans` table.',
      answer: 'SELECT * FROM plans',
      accept: [sqlPattern('SELECT * FROM plans')],
      reject: ['SELECT plans', 'FROM plans SELECT *', 'SELECT * FROM plan', 'SELECT * plans'],
      hint: 'Two words, a star, and the name of the table.',
      explain:
        'The star is the only part people forget. Without it the database does not know which columns you meant.',
    },
    {
      id: 'select-all-agents',
      prompt: 'Ask for every column of every row in the `agents` table.',
      answer: 'SELECT * FROM agents',
      accept: [sqlPattern('SELECT * FROM agents')],
      reject: ['SELECT * FROM plans', 'SELECT * FROM agent', 'SELECT agents'],
      explain:
        'The shape never changes. Only the table name moves, which is what makes this the query you will type most often.',
    },
    {
      id: 'select-all-customers',
      prompt: 'Ask for every column of every row in the `customers` table.',
      answer: 'SELECT * FROM customers',
      accept: [sqlPattern('SELECT * FROM customers')],
      reject: ['SELECT * FROM customer', 'SELECT * FROM Customers Ltd', 'SELECT customers'],
      hint: 'The table name is plural.',
      explain:
        'This one returns 400 rows. Running it is how you find out how big a table is before you do anything else with it.',
    },
  ],
  lab: {
    brief:
      'Look at two tables you have not run a query against yet. Ask for everything in each one, and read the row count under each result.',
    objectives: [
      {
        id: 'see-all-plans',
        text: 'Return every column of every row in `plans`',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 4) &&
          columnsAre(result, ['id', 'name', 'monthly_price']),
      },
      {
        id: 'see-all-agents',
        text: 'Return every column of every row in `agents`',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 12) &&
          columnsAre(result, ['id', 'name', 'team', 'hired_at']),
      },
    ],
    solution: ['SELECT * FROM plans', 'SELECT * FROM agents'],
  },
  quiz: [
    {
      id: 'what-star-means',
      question: 'What does the `*` mean in `SELECT * FROM agents`?',
      options: [
        'Multiply the values together',
        'Every column',
        'Every row that is not empty',
        'Sort the result',
      ],
      answer: 1,
      explain:
        'It is shorthand for the column list. Naming the columns yourself is the next lesson.',
    },
    {
      id: 'which-word-picks-table',
      question: 'Which word says which table to read?',
      options: ['SELECT', 'TABLE', 'FROM', 'The star'],
      answer: 2,
      explain: '`SELECT` picks columns and `FROM` picks the table. Every query needs both.',
    },
    {
      id: 'rows-returned',
      question: 'The `plans` table has four rows. How many does `SELECT * FROM plans` return?',
      options: [
        'One',
        'Four',
        'None until you ask for a column by name',
        'It depends on the order',
      ],
      answer: 1,
      explain: 'A query with nothing narrowing it returns every row the table holds.',
    },
    {
      id: 'lowercase-keywords',
      question: 'Is `select * from plans` a valid query?',
      options: [
        'No, keywords must be capitals',
        'No, it needs a semicolon first',
        'Only on SQLite',
        'Yes, capitals in keywords are a habit rather than a rule',
      ],
      answer: 3,
      explain:
        'The database treats them the same. Capitals are worth keeping because they make a long query readable.',
    },
  ],
  recap: {
    points: [
      '`SELECT` says which columns you want, and `*` means all of them.',
      '`FROM` says which table to read.',
      'A query with nothing narrowing it returns every row in the table.',
      'Keywords are not case-sensitive. Writing them in capitals is a habit worth keeping.',
    ],
    homework:
      'Run `SELECT * FROM customers` and look at the row count under the result. Then run the same query against `tickets` and `events`. Write down which of the three tables is the largest.',
  },
});
