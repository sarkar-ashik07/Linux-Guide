import { defineSqlLesson } from '../../../authoring';
import { columnsAreInOrder, rowCountIs, sqlPattern, succeeded } from '../../../sql-checks';

/**
 * Naming the columns instead of taking all of them.
 *
 * Built on `plans` rather than `customers` because the whole result is four
 * rows, so a learner can see every row of every example. `LIMIT` would be the
 * obvious way to use a bigger table and it is not taught until the next lesson.
 */
export default defineSqlLesson({
  slug: 'choosing-columns',
  title: 'Choosing columns',
  summary:
    'Ask for the columns you want instead of all of them, put them in any order, and rename them with AS.',
  minutes: 8,
  objectives: [
    'Ask for named columns instead of every column',
    'Control the order the columns come back in',
    'Rename a column in the result with `AS`',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'The star gives you every column. Most of the time you want two or three.',
    },
    {
      type: 'paragraph',
      text: 'Replace the star with the names you want, separated by commas.',
    },
    { type: 'terminal', lines: ['SELECT name, monthly_price FROM plans'] },
    {
      type: 'table',
      headers: ['name', 'monthly_price'],
      rows: [
        ['Free', '0'],
        ['Starter', '19'],
        ['Pro', '49'],
        ['Enterprise', '199'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Four rows still came back. Asking for fewer columns never changes how many rows you get.',
    },
    {
      type: 'note',
      text: 'That catches people out. Columns are the width of the answer and rows are the height. Nothing in this lesson touches the height.',
    },
    { type: 'heading', text: 'Why not always use the star' },
    {
      type: 'paragraph',
      text: 'On a wide table the star gives you columns you have to look past to find the one you wanted.',
    },
    {
      type: 'paragraph',
      text: 'Naming columns also says what you meant. Someone reading your query later can see which pieces of information the answer depended on.',
    },
    { type: 'heading', text: 'The order is yours' },
    {
      type: 'paragraph',
      text: 'Columns come back in the order you write them, not the order they sit in the table.',
    },
    { type: 'terminal', lines: ['SELECT monthly_price, name FROM plans'] },
    {
      type: 'table',
      headers: ['monthly_price', 'name'],
      rows: [
        ['0', 'Free'],
        ['19', 'Starter'],
        ['49', 'Pro'],
        ['199', 'Enterprise'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Same rows, same values, different arrangement. The table on disk did not change.',
    },
    { type: 'heading', text: 'Renaming a column' },
    {
      type: 'paragraph',
      text: 'Column names in a database are often short and awkward. `AS` gives one a better name in the result.',
    },
    {
      type: 'terminal',
      lines: ['SELECT name AS plan, monthly_price AS price_per_month FROM plans'],
    },
    {
      type: 'table',
      headers: ['plan', 'price_per_month'],
      rows: [
        ['Free', '0'],
        ['Starter', '19'],
        ['Pro', '49'],
        ['Enterprise', '199'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The headings changed and nothing else did. A name given with `AS` is called an **alias**. It lasts as long as the result and never touches the table.',
    },
    {
      type: 'paragraph',
      text: 'An alias with a space in it needs double quotes around it.',
    },
    { type: 'terminal', lines: ['SELECT name AS "plan name" FROM plans'] },
    {
      type: 'table',
      headers: ['plan name'],
      rows: [['Free'], ['Starter'], ['Pro'], ['Enterprise']],
    },
    {
      type: 'note',
      text: 'Aliases matter more than they look. From Chapter 3 onward you will build columns that have no name at all until you give them one.',
    },
  ],
  commands: [
    { command: 'SELECT a, b', description: 'Asks for named columns, in the order you write them.' },
    { command: 'AS', description: 'Gives a column a different name in the result.' },
  ],
  drills: [
    {
      id: 'two-columns',
      prompt: 'From `plans`, ask for the `name` and `monthly_price` columns, in that order.',
      answer: 'SELECT name, monthly_price FROM plans',
      accept: [sqlPattern('SELECT name, monthly_price FROM plans')],
      reject: [
        'SELECT * FROM plans',
        'SELECT monthly_price, name FROM plans',
        'SELECT name monthly_price FROM plans',
      ],
      hint: 'Put a comma between the two column names.',
      explain:
        'The comma is what separates columns. Leave it out and the database reads the second name as an alias for the first.',
    },
    {
      id: 'columns-reordered',
      prompt: 'From `agents`, ask for `team` first and `name` second.',
      answer: 'SELECT team, name FROM agents',
      accept: [sqlPattern('SELECT team, name FROM agents')],
      reject: ['SELECT name, team FROM agents', 'SELECT * FROM agents'],
      explain:
        'You control the arrangement of the answer. The order the columns sit in the table has no say in it.',
    },
    {
      id: 'alias-a-column',
      prompt: 'From `plans`, ask for `monthly_price` and call it `price` in the result.',
      answer: 'SELECT monthly_price AS price FROM plans',
      accept: [sqlPattern('SELECT monthly_price AS price FROM plans')],
      reject: [
        'SELECT price FROM plans',
        'SELECT monthly_price FROM plans',
        'SELECT price AS monthly_price FROM plans',
      ],
      hint: 'The real column name comes first, then `AS`, then the name you want.',
      explain:
        'The order matters. `AS` renames the thing on its left, so the table column has to come first.',
    },
  ],
  lab: {
    brief:
      'Build one result that a person could read without knowing the table. Take the support staff, show their team before their name, and give both columns friendlier headings.',
    objectives: [
      {
        id: 'named-columns',
        text: 'Return only the `team` and `name` columns from `agents`, team first',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 12) && result.columns.length === 2,
      },
      {
        id: 'aliased-headings',
        text: 'Rename them so the result reads `department` then `agent`',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 12) &&
          columnsAreInOrder(result, ['department', 'agent']),
      },
    ],
    solution: [
      'SELECT team, name FROM agents',
      'SELECT team AS department, name AS agent FROM agents',
    ],
  },
  quiz: [
    {
      id: 'fewer-columns-rows',
      question:
        'A table has 400 rows. You ask for two of its columns instead of all six. How many rows come back?',
      options: ['400', 'Two', 'Six', 'It depends which columns'],
      answer: 0,
      explain:
        'Columns are the width of the answer. Nothing in this lesson changes the number of rows.',
    },
    {
      id: 'what-as-does',
      question: 'What does `AS` change?',
      options: [
        'The column name stored in the table',
        'The order the rows come back in',
        'Only the heading in the result',
        'The kind of value the column holds',
      ],
      answer: 2,
      explain: 'An alias lasts as long as the result. The table on disk is untouched.',
    },
    {
      id: 'column-order',
      question: 'What decides the order the columns appear in?',
      options: [
        'The order they were created in the table',
        'Alphabetical order',
        'The database picks the most useful order',
        'The order you write them after SELECT',
      ],
      answer: 3,
      explain: 'You arrange the answer. The table has its own order and the query ignores it.',
    },
    {
      id: 'alias-with-space',
      question: 'You want a result column headed `plan name`, with a space. What do you need?',
      options: [
        'Double quotes around the alias',
        'A comma before the alias',
        'Nothing, spaces are allowed',
        'An underscore instead of the space',
      ],
      answer: 0,
      explain:
        'Without quotes the database reads the space as the end of the name and then cannot make sense of the rest.',
    },
  ],
  recap: {
    points: [
      'Replace the star with column names, separated by commas.',
      'Columns come back in the order you write them.',
      '`AS` renames a column in the result and never changes the table.',
      'An alias containing a space needs double quotes around it.',
      'Choosing columns changes the width of the answer, never the number of rows.',
    ],
    homework:
      'Run `SELECT * FROM tickets` and look at the column names. Then write a query that returns only the three columns you would want if somebody asked you what a ticket was about.',
  },
});
