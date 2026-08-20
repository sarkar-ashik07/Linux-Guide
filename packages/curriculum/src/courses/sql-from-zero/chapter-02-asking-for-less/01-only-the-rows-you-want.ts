import { defineSqlLesson } from '../../../authoring';
import { isSortedBy, rowCountIs, sqlPattern, succeeded, valuesOf } from '../../../sql-checks';

/**
 * `WHERE`, and the first query that answers a question rather than dumping a
 * table.
 *
 * Quoting is taught here rather than left to be discovered. `WHERE country =
 * France` produces `no such column: France`, which is the least guessable error
 * in the chapter — the message names something the learner never typed as a
 * column.
 */
export default defineSqlLesson({
  slug: 'only-the-rows-you-want',
  title: 'Only the rows you want',
  summary:
    'Use WHERE to keep only the rows that match, compare text and numbers, and quote values correctly.',
  minutes: 9,
  objectives: [
    'Keep only the rows that match a condition',
    'Compare text and numbers with the right operator',
    'Quote a text value, and know why a number needs no quotes',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Every query so far returned every row in the table. Real questions are about some of the rows.',
    },
    {
      type: 'paragraph',
      text: '`WHERE` states the condition a row has to meet. Rows that fail it are not returned.',
    },
    {
      type: 'terminal',
      lines: ["SELECT company, country FROM customers WHERE country = 'France' ORDER BY company"],
    },
    {
      type: 'table',
      headers: ['company', 'country'],
      rows: [
        ['Aldergate Analytics', 'France'],
        ['Ashgrove Capital', 'France'],
        ['Brightline Labs', 'France'],
        ['Dunmore Analytics', 'France'],
      ],
    },
    {
      type: 'paragraph',
      text: 'That is the first four rows. Thirty-three came back, out of four hundred customers.',
    },
    {
      type: 'paragraph',
      text: 'Notice where `WHERE` sits: after the table, before `ORDER BY`. That order is fixed.',
    },
    { type: 'heading', text: 'Text needs quotes' },
    {
      type: 'paragraph',
      text: "A text value goes in single quotes: `'France'`. A number does not: `19`.",
    },
    {
      type: 'paragraph',
      text: 'Forgetting the quotes gives a message that reads strangely at first.',
    },
    { type: 'terminal', lines: ['SELECT company FROM customers WHERE country = France'] },
    { type: 'terminal', caption: 'The error', lines: ['no such column: France'] },
    {
      type: 'paragraph',
      text: 'Without quotes the database reads `France` as a column name. Quotes are what say "this is a value, not a name".',
    },
    {
      type: 'note',
      text: 'Double quotes mean something else here. You met them in Chapter 1 for an alias with a space, and that is what they are for: names, not values.',
    },
    { type: 'heading', text: 'Comparing numbers' },
    {
      type: 'paragraph',
      text: 'Numbers can be compared for size as well as equality.',
    },
    { type: 'terminal', lines: ['SELECT name, monthly_price FROM plans WHERE monthly_price > 20'] },
    {
      type: 'table',
      headers: ['name', 'monthly_price'],
      rows: [
        ['Pro', '49'],
        ['Enterprise', '199'],
      ],
    },
    { type: 'heading', text: 'The operators' },
    {
      type: 'table',
      headers: ['Operator', 'Means'],
      rows: [
        ['`=`', 'Equal to'],
        ['`!=`', 'Not equal to'],
        ['`>`', 'Greater than'],
        ['`<`', 'Less than'],
        ['`>=`', 'Greater than or equal to'],
        ['`<=`', 'Less than or equal to'],
      ],
    },
    {
      type: 'paragraph',
      text: 'One equals sign, not two. Some languages use `==` for comparison. SQL uses one.',
    },
    {
      type: 'paragraph',
      text: 'These work on text too. `<` on text means earlier in alphabetical order, which is occasionally useful and often surprising.',
    },
    { type: 'heading', text: 'Filtering does not change the columns' },
    {
      type: 'paragraph',
      text: 'You can filter on a column without asking for it. This returns one column and reads two.',
    },
    {
      type: 'terminal',
      lines: ["SELECT company FROM customers WHERE status = 'trial' ORDER BY company"],
    },
    {
      type: 'table',
      headers: ['company'],
      rows: [
        ['Juniper Logistics'],
        ['Northwind Motors'],
        ['Redwood Biotech'],
        ['Silverbirch Retail'],
        ['Umberfield Health'],
      ],
    },
    { type: 'paragraph', text: 'Five customers are on trial, and that is all five of them.' },
    {
      type: 'paragraph',
      text: '`status` never appears in the result. `SELECT` chooses the width of the answer and `WHERE` chooses the height. They are independent.',
    },
  ],
  commands: [
    { command: 'WHERE', description: 'Keeps only the rows that meet a condition.' },
    { command: '=', description: 'Equal to. One equals sign, not two.' },
    { command: '!=', description: 'Not equal to.' },
    { command: '<', description: 'Less than. Also `>`, `<=` and `>=`.' },
  ],
  drills: [
    {
      id: 'where-country',
      prompt: 'From `customers`, return `company` for the customers in Ireland.',
      answer: "SELECT company FROM customers WHERE country = 'Ireland'",
      accept: [sqlPattern("SELECT company FROM customers WHERE country = 'Ireland'")],
      reject: [
        'SELECT company FROM customers WHERE country = Ireland',
        "SELECT company FROM customers WHERE company = 'Ireland'",
        'SELECT company FROM customers',
      ],
      hint: 'The country is text, so it needs single quotes around it.',
      explain:
        'Without the quotes the database looks for a column called Ireland and cannot find one.',
    },
    {
      id: 'where-number',
      prompt: 'From `plans`, return `name` and `monthly_price` for plans costing less than 50.',
      answer: 'SELECT name, monthly_price FROM plans WHERE monthly_price < 50',
      accept: [sqlPattern('SELECT name, monthly_price FROM plans WHERE monthly_price < 50')],
      reject: [
        'SELECT name, monthly_price FROM plans WHERE monthly_price > 50',
        "SELECT name, monthly_price FROM plans WHERE monthly_price < '50'",
        'SELECT name, monthly_price FROM plans',
      ],
      explain:
        'A number needs no quotes. Quote it and you are comparing text, which sorts by character.',
    },
    {
      id: 'where-not-equal',
      prompt:
        'From `customers`, return `company` for every customer whose `status` is not `active`.',
      answer: "SELECT company FROM customers WHERE status != 'active'",
      accept: [sqlPattern("SELECT company FROM customers WHERE status != 'active'")],
      reject: [
        "SELECT company FROM customers WHERE status = 'active'",
        "SELECT company FROM customers WHERE status not 'active'",
      ],
      hint: 'An exclamation mark and an equals sign.',
      explain:
        'Remember this one. The next lessons show a case where `!=` quietly leaves out rows you wanted.',
    },
  ],
  lab: {
    brief:
      'Find the customers worth chasing. Start from everyone, narrow to one country, then narrow again to the ones who have not left — and sort the answer so somebody else could check it.',
    objectives: [
      {
        id: 'one-country',
        text: 'Return the `company` and `country` of every customer in Germany',
        check: ({ result }) =>
          succeeded(result) &&
          result.rows.length > 0 &&
          valuesOf(result, 'country').every((value) => String(value).trim() === 'Germany'),
      },
      {
        id: 'still-with-us',
        text: 'Return the `company` of every customer whose `status` is `active`, sorted alphabetically',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 274) && isSortedBy(result, 'company', 'asc'),
      },
    ],
    solution: [
      "SELECT company, country FROM customers WHERE country = 'Germany'",
      "SELECT company FROM customers WHERE status = 'active' ORDER BY company",
    ],
  },
  quiz: [
    {
      id: 'where-position',
      question: 'Where does `WHERE` go?',
      options: [
        'After the table name and before `ORDER BY`',
        'Before `SELECT`',
        'After `ORDER BY`',
        'At the very end, after `LIMIT`',
      ],
      answer: 0,
      explain: 'The shape is fixed: `SELECT`, `FROM`, `WHERE`, `ORDER BY`, `LIMIT`.',
    },
    {
      id: 'missing-quotes',
      question: '`WHERE country = France` returns `no such column: France`. Why?',
      options: [
        'France is not in the table',
        'Without quotes the database reads France as a column name',
        'Country names must be capitalised',
        'The table is missing an index',
      ],
      answer: 1,
      explain: 'Quotes are what mark something as a value. Without them it is read as a name.',
    },
    {
      id: 'filter-without-selecting',
      question: 'Can you filter on a column you did not ask for in `SELECT`?',
      options: [
        'Only if you rename it with `AS`',
        'No, it must appear in both',
        'Only on numbers',
        'Yes, `SELECT` sets the columns and `WHERE` sets the rows',
      ],
      answer: 3,
      explain:
        'They are independent. One chooses the width of the answer and the other the height.',
    },
    {
      id: 'one-equals',
      question: 'How do you test that two things are equal in SQL?',
      options: ['`==`', '`equals`', '`=`', '`===`'],
      answer: 2,
      explain: 'One equals sign. SQL has no separate assignment operator to distinguish it from.',
    },
  ],
  recap: {
    points: [
      '`WHERE` keeps only the rows that meet a condition.',
      'It goes after the table name and before `ORDER BY`.',
      'Text values need single quotes. Numbers do not.',
      'Without quotes, a value is read as a column name.',
      '`SELECT` chooses which columns come back. `WHERE` chooses which rows.',
    ],
    homework:
      'Write a query returning every ticket whose `priority` is `urgent`, sorted with the oldest first. Then change the operator so it returns every ticket that is not urgent, and note how many more rows you get.',
  },
});
