import { defineSqlLesson } from '../../../authoring';
import { isSortedBy, rowCountIs, rowsAreInOrder, sqlPattern, succeeded } from '../../../sql-checks';

/**
 * `ORDER BY` and `LIMIT`, and the trap of using the second without the first.
 *
 * The chapter's most important lesson. `LIMIT` on its own returns rows in
 * whatever order the database found them, which looks like an answer and is
 * not one — the first mistake a beginner makes that produces a confident wrong
 * result rather than an error.
 */
export default defineSqlLesson({
  slug: 'putting-rows-in-order',
  title: 'Putting rows in order',
  summary:
    'Sort a result with ORDER BY, cut it short with LIMIT, and learn why using LIMIT alone gives an answer you cannot trust.',
  minutes: 9,
  objectives: [
    'Sort a result by any column, up or down',
    'Return only the first few rows',
    'Explain why `LIMIT` without `ORDER BY` is unreliable',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'So far every result arrived in whatever order the database happened to keep it. You can ask for a different one.',
    },
    { type: 'heading', text: 'Sorting' },
    {
      type: 'paragraph',
      text: '`ORDER BY` goes at the end and names the column to sort on.',
    },
    { type: 'terminal', lines: ['SELECT name, monthly_price FROM plans ORDER BY monthly_price'] },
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
      text: 'Numbers sort smallest first. Text sorts alphabetically. Dates sort oldest first, as long as they are written year first.',
    },
    { type: 'heading', text: 'The other direction' },
    {
      type: 'paragraph',
      text: 'Add `DESC` to sort downwards. It is short for descending.',
    },
    { type: 'terminal', lines: ['SELECT name FROM plans ORDER BY name DESC'] },
    {
      type: 'table',
      headers: ['name'],
      rows: [['Starter'], ['Pro'], ['Free'], ['Enterprise']],
    },
    {
      type: 'paragraph',
      text: 'That is the plan names in reverse alphabetical order. It is not the prices in reverse, because the sort was on `name`.',
    },
    {
      type: 'note',
      text: 'Sorting a column of text gives you alphabetical order, even when the text looks like it means something else. Sort on the column you actually mean.',
    },
    {
      type: 'paragraph',
      text: 'The opposite of `DESC` is `ASC`. You almost never write it, because sorting upwards is what happens anyway.',
    },
    { type: 'heading', text: 'Asking for fewer rows' },
    {
      type: 'paragraph',
      text: '`LIMIT` caps how many rows come back. It goes last.',
    },
    {
      type: 'terminal',
      lines: ['SELECT name, monthly_price FROM plans ORDER BY monthly_price DESC LIMIT 2'],
    },
    {
      type: 'table',
      headers: ['name', 'monthly_price'],
      rows: [
        ['Enterprise', '199'],
        ['Pro', '49'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Sort downwards by price, then keep two. That is how you ask for the two most expensive plans.',
    },
    { type: 'heading', text: 'Why LIMIT alone cannot be trusted' },
    {
      type: 'paragraph',
      text: 'Here is a query that looks reasonable and is not.',
    },
    { type: 'terminal', lines: ['SELECT company FROM customers LIMIT 3'] },
    {
      type: 'table',
      headers: ['company'],
      rows: [['Everline Logistics'], ['Westford Foods'], ['Driftwood Logistics']],
    },
    {
      type: 'paragraph',
      text: 'Three rows came back. But three out of which four hundred, and why those three?',
    },
    {
      type: 'paragraph',
      text: 'The query never said. Without `ORDER BY`, you asked for three rows and the database gave you three rows. It made no promise about which ones.',
    },
    {
      type: 'warning',
      text: 'A result like this can change without the data changing. The same query on the same rows may hand back a different three tomorrow, and nothing will warn you.',
    },
    {
      type: 'paragraph',
      text: 'Sort first, and the question has an answer you can defend.',
    },
    { type: 'terminal', lines: ['SELECT company FROM customers ORDER BY company LIMIT 3'] },
    {
      type: 'table',
      headers: ['company'],
      rows: [['Aldergate Analytics'], ['Aldergate Biotech'], ['Aldergate Energy']],
    },
    {
      type: 'paragraph',
      text: 'Different rows, and this time the query says why. These are the first three alphabetically.',
    },
    {
      type: 'note',
      text: 'This is the shape of most wrong answers in SQL. The query runs, rows come back, and nothing tells you the question was underspecified. Watch for it whenever you see `LIMIT` with no sort above it.',
    },
  ],
  commands: [
    { command: 'ORDER BY', description: 'Sorts the result by a column. Goes after `FROM`.' },
    { command: 'DESC', description: 'Sorts downwards instead of upwards.' },
    { command: 'LIMIT', description: 'Caps how many rows come back. Goes last.' },
  ],
  drills: [
    {
      id: 'sort-plans-by-price',
      prompt: 'From `plans`, return `name` and `monthly_price`, cheapest first.',
      answer: 'SELECT name, monthly_price FROM plans ORDER BY monthly_price',
      accept: [
        sqlPattern('SELECT name, monthly_price FROM plans ORDER BY monthly_price'),
        sqlPattern('SELECT name, monthly_price FROM plans ORDER BY monthly_price ASC'),
      ],
      reject: [
        'SELECT name, monthly_price FROM plans ORDER BY monthly_price DESC',
        'SELECT name, monthly_price FROM plans ORDER BY name',
        'SELECT name, monthly_price FROM plans',
      ],
      hint: 'Upwards is the default, so you do not need a word for it.',
      explain:
        'Sorting upwards needs no keyword. `ASC` exists and is accepted, but almost nobody writes it.',
    },
    {
      id: 'sort-agents-desc',
      prompt: 'From `agents`, return `name`, in reverse alphabetical order.',
      answer: 'SELECT name FROM agents ORDER BY name DESC',
      accept: [sqlPattern('SELECT name FROM agents ORDER BY name DESC')],
      reject: [
        'SELECT name FROM agents ORDER BY name',
        'SELECT name FROM agents DESC',
        'SELECT name DESC FROM agents',
      ],
      explain:
        '`DESC` attaches to the column in the `ORDER BY`, not to the query. That matters once you sort on two columns at once.',
    },
    {
      id: 'top-plan',
      prompt: 'From `plans`, return the single most expensive plan, with both its columns.',
      answer: 'SELECT name, monthly_price FROM plans ORDER BY monthly_price DESC LIMIT 1',
      accept: [
        sqlPattern('SELECT name, monthly_price FROM plans ORDER BY monthly_price DESC LIMIT 1'),
      ],
      reject: [
        'SELECT name, monthly_price FROM plans LIMIT 1',
        'SELECT name, monthly_price FROM plans ORDER BY monthly_price LIMIT 1',
        'SELECT name, monthly_price FROM plans ORDER BY monthly_price DESC',
      ],
      hint: 'Sort downwards, then keep one.',
      explain:
        'Sort then cut is the shape of every "top" question. Without the sort you would get a row, but not the right one.',
    },
  ],
  lab: {
    brief:
      'Answer two questions about the price list, then one about the customers. Each answer has to be one query, and the last one must be defensible: somebody should be able to read it and see why those rows and no others.',
    objectives: [
      {
        id: 'plans-cheapest-first',
        text: 'Return every plan name and price, cheapest first',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 4) && isSortedBy(result, 'monthly_price', 'asc'),
      },
      {
        id: 'two-dearest-plans',
        text: 'Return only the two most expensive plans, dearest first',
        check: ({ result }) =>
          succeeded(result) &&
          rowsAreInOrder(result, [
            { name: 'Enterprise', monthly_price: 199 },
            { name: 'Pro', monthly_price: 49 },
          ]),
      },
      {
        id: 'first-five-customers',
        text: 'Return the five customer companies that come first alphabetically',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 5) &&
          isSortedBy(result, 'company', 'asc') &&
          rowsAreInOrder(result, [
            { company: 'Aldergate Analytics' },
            { company: 'Aldergate Biotech' },
            { company: 'Aldergate Energy' },
            { company: 'Aldergate Marine' },
            { company: 'Aldergate Media' },
          ]),
      },
    ],
    solution: [
      'SELECT name, monthly_price FROM plans ORDER BY monthly_price',
      'SELECT name, monthly_price FROM plans ORDER BY monthly_price DESC LIMIT 2',
      'SELECT company FROM customers ORDER BY company LIMIT 5',
    ],
  },
  quiz: [
    {
      id: 'where-order-by-goes',
      question: 'Where does `ORDER BY` go in a query?',
      options: [
        'Before `SELECT`',
        'Between `SELECT` and `FROM`',
        'After the table name',
        'It can go anywhere',
      ],
      answer: 2,
      explain: 'The order is fixed: `SELECT`, then `FROM`, then `ORDER BY`, then `LIMIT`.',
    },
    {
      id: 'limit-alone',
      question: 'You run `SELECT company FROM customers LIMIT 10`. What have you asked for?',
      options: [
        'The ten oldest customers',
        'The first ten alphabetically',
        'Ten rows, with no say in which ten',
        'A random ten, chosen fresh each time',
      ],
      answer: 2,
      explain:
        'The database returns ten rows and promises nothing about which. Sorting first is what turns it into an answer.',
    },
    {
      id: 'desc-on-text',
      question: 'What does `ORDER BY name DESC` do to a column of company names?',
      options: [
        'Sorts them from Z to A',
        'Sorts them by length, longest first',
        'Sorts them by how recently they signed up',
        'Nothing, `DESC` only works on numbers',
      ],
      answer: 0,
      explain:
        'Text sorts alphabetically and `DESC` reverses that. The column you sort on decides the meaning.',
    },
    {
      id: 'sort-then-cut',
      question: 'You want the three newest customers. Which shape does the query need?',
      options: [
        '`LIMIT 3` on its own',
        '`ORDER BY signup_date` then `LIMIT 3`',
        '`ORDER BY signup_date DESC` then `LIMIT 3`',
        '`ORDER BY company DESC` then `LIMIT 3`',
      ],
      answer: 2,
      explain:
        'Newest means the largest date, so sort downwards and then cut. Sorting upwards would give you the three oldest.',
    },
  ],
  recap: {
    points: [
      '`ORDER BY` sorts the result, and goes after the table name.',
      '`DESC` sorts downwards. Upwards is what happens without it.',
      '`LIMIT` caps how many rows come back, and goes last.',
      'Sort first, then cut. That is the shape of every "top" or "first" question.',
      '`LIMIT` without `ORDER BY` returns rows the query never chose, which is an answer you cannot defend.',
    ],
    homework:
      'Write a query that returns the five most recently hired support agents, newest first. Then remove the `ORDER BY` and run it again. Compare the two results and note which agents changed.',
  },
});
