import { defineSqlLesson } from '../../../authoring';
import { answerIs, rowCountIs, sqlPattern, succeeded } from '../../../sql-checks';

/**
 * Types, and the comparison that is true and should not be.
 *
 * `'10' < '9'` is the whole lesson. It is true, it produces no error, and the
 * conclusion a learner draws from it — that text compares character by
 * character — is the same conclusion that explains `max(company)` in Chapter 3,
 * the trailing spaces in lesson 1, and why dates are stored the way they are.
 * One fact, four places it already mattered.
 *
 * SQLite's flexible typing is stated plainly rather than apologised for. A
 * learner moving to PostgreSQL will meet a stricter engine that refuses some of
 * this, and the honest framing is that strictness is the normal case.
 */
export default defineSqlLesson({
  slug: 'types-and-comparing-across-them',
  title: 'Types, and comparing across them',
  summary:
    'Learn what type a value has, why text and numbers compare differently, and how to convert between them with CAST.',
  minutes: 11,
  objectives: [
    'Say what type a stored value has',
    'Explain why a text comparison gives a different answer from a number comparison',
    'Convert a value from one type to another',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Chapter 2 said a number needs no quotes and text does. This lesson is about what that difference actually does.',
    },
    { type: 'terminal', lines: ["SELECT '10' < '9' AS as_text, 10 < 9 AS as_numbers"] },
    { type: 'table', headers: ['as_text', 'as_numbers'], rows: [['1', '0']] },
    {
      type: 'paragraph',
      text: 'The same comparison, two answers. Ten is not less than nine, and the text `10` is less than the text `9`.',
    },
    {
      type: 'note',
      text: 'True and false come back as 1 and 0 here. SQLite has no separate boolean type, and PostgreSQL would print `t` and `f` for the same query. The values mean the same thing.',
    },
    { type: 'heading', text: 'Why text compares that way' },
    {
      type: 'paragraph',
      text: 'Text is compared one character at a time, left to right, stopping at the first difference.',
    },
    {
      type: 'paragraph',
      text: 'The first character of `10` is `1` and the first character of `9` is `9`. One comes before nine, so the comparison finishes there and says yes.',
    },
    {
      type: 'paragraph',
      text: 'The length is never considered. Text sorting is alphabetical order, and `10` comes before `9` in a list of words.',
    },
    {
      type: 'paragraph',
      text: 'You have already seen this three times. `max(company)` picked a lowercase name in Chapter 3, and a trailing space split a group in this one. Dates sort correctly only because their format was chosen for it.',
    },
    { type: 'heading', text: 'What type a value has' },
    {
      type: 'paragraph',
      text: '`typeof()` answers directly, and the answer is about the value rather than the column.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT typeof(amount) AS amount_type, typeof(issued_at) AS date_type FROM invoices LIMIT 1',
      ],
    },
    { type: 'table', headers: ['amount_type', 'date_type'], rows: [['real', 'text']] },
    {
      type: 'paragraph',
      text: 'The amount is a number with a decimal part, and the date is text, which is what lesson 3 said. Now you can check rather than take it on trust.',
    },
    {
      type: 'note',
      text: 'This database is unusually relaxed: a column declared as one type will accept another, so `typeof` can differ from row to row. PostgreSQL and MySQL refuse the value instead. Being asked what type something is, rather than being told, is the exception here rather than the rule.',
    },
    { type: 'heading', text: 'Converting' },
    { type: 'paragraph', text: '`CAST` converts a value from one type to another.' },
    {
      type: 'terminal',
      lines: [
        "SELECT CAST('10' AS INTEGER) < 9 AS answer, typeof(CAST('10' AS INTEGER)) AS its_type",
      ],
    },
    { type: 'table', headers: ['answer', 'its_type'], rows: [['0', 'integer']] },
    {
      type: 'paragraph',
      text: 'Now it is false, which is the arithmetic answer. Converting first is how you make a comparison mean what you intended.',
    },
    {
      type: 'paragraph',
      text: 'It is also the third way to fix the division from lesson 2.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(resolved_at) / count(*) AS wrong,',
        '  CAST(count(resolved_at) AS REAL) / count(*) AS right_answer',
        'FROM tickets',
      ],
    },
    { type: 'table', headers: ['wrong', 'right_answer'], rows: [['0', '0.85']] },
    {
      type: 'paragraph',
      text: 'Same result as multiplying by `1.0`, and it says what it means. Use whichever reads better to you.',
    },
    { type: 'heading', text: 'When a conversion cannot work' },
    {
      type: 'paragraph',
      text: 'Converting text that is not a number does not fail. It gives zero.',
    },
    {
      type: 'terminal',
      lines: ["SELECT CAST('banana' AS INTEGER) AS nonsense, CAST('12kg' AS INTEGER) AS partial"],
    },
    { type: 'table', headers: ['nonsense', 'partial'], rows: [['0', '12']] },
    {
      type: 'paragraph',
      text: 'Zero for text with no number in it, and 12 for text that starts with one. Neither is an error, and both are dangerous in a total.',
    },
    {
      type: 'paragraph',
      text: 'A column of prices stored as text, cast and summed, will quietly count every unparseable row as nothing.',
    },
    {
      type: 'note',
      text: "PostgreSQL refuses `CAST('banana' AS INTEGER)` outright. The permissive answer here is the more dangerous one, because a zero disappears into a sum and an error does not.",
    },
    { type: 'heading', text: 'The habit' },
    {
      type: 'paragraph',
      text: 'When a comparison gives an answer you did not expect, check the types before checking the logic.',
    },
    {
      type: 'paragraph',
      text: 'A number stored as text sorts wrongly, compares wrongly and totals to something plausible. All three are quiet.',
    },
  ],
  commands: [
    {
      command: 'typeof(value)',
      description: "The value's type: `integer`, `real`, `text` or `null`.",
    },
    {
      command: 'CAST(value AS INTEGER)',
      description: 'Converts a value. `REAL` and `TEXT` also work.',
    },
  ],
  drills: [
    {
      id: 'compare-as-text',
      prompt: 'Return whether the text `10` is less than the text `9`, named `as_text`.',
      answer: "SELECT '10' < '9' AS as_text",
      accept: [sqlPattern("SELECT '10' < '9' AS as_text")],
      reject: ['SELECT 10 < 9 AS as_text', "SELECT '10' > '9' AS as_text"],
      explain: 'It comes back as 1, meaning true, and the first character is the whole reason.',
    },
    {
      id: 'check-a-type',
      prompt: 'From `invoices`, return the type of `issued_at` for one row, named `date_type`.',
      answer: 'SELECT typeof(issued_at) AS date_type FROM invoices LIMIT 1',
      accept: [sqlPattern('SELECT typeof(issued_at) AS date_type FROM invoices LIMIT 1')],
      reject: [
        'SELECT type(issued_at) AS date_type FROM invoices LIMIT 1',
        'SELECT issued_at AS date_type FROM invoices LIMIT 1',
      ],
      explain:
        'Text, because this database has no date type. Lesson 3 said so and now you have checked.',
    },
    {
      id: 'cast-to-compare',
      prompt: 'Convert the text `10` to an integer and compare it with 9, named `answer`.',
      answer: "SELECT CAST('10' AS INTEGER) < 9 AS answer",
      accept: [sqlPattern("SELECT CAST('10' AS INTEGER) < 9 AS answer")],
      reject: ["SELECT CAST('10' AS TEXT) < 9 AS answer", "SELECT '10' < 9 AS answer"],
      hint: 'The conversion goes around the text, before the comparison.',
      explain: 'Zero, meaning false, which is the answer arithmetic gives.',
    },
    {
      id: 'cast-to-divide',
      prompt:
        'From `tickets`, return the share that are resolved as a decimal named `share`, using `CAST` rather than multiplying by `1.0`.',
      answer: 'SELECT CAST(count(resolved_at) AS REAL) / count(*) AS share FROM tickets',
      accept: [
        sqlPattern('SELECT CAST(count(resolved_at) AS REAL) / count(*) AS share FROM tickets'),
      ],
      reject: [
        'SELECT CAST(count(resolved_at) / count(*) AS REAL) AS share FROM tickets',
        'SELECT count(resolved_at) / CAST(count(*) AS INTEGER) AS share FROM tickets',
      ],
      hint: 'The conversion has to happen before the division, not to its result.',
      explain:
        'Casting the answer is too late. The fraction was thrown away while it was still whole.',
    },
  ],
  lab: {
    brief:
      'Convince yourself that a type changes an answer. Get the surprising comparison, fix it, then find out what this database does with a conversion that cannot possibly work.',
    objectives: [
      {
        id: 'the-surprise',
        text: 'Return whether the text `10` is less than the text `9`',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 1),
      },
      {
        id: 'the-fix',
        text: 'Convert the text `10` to an integer and compare it with 9 again',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 0),
      },
      {
        id: 'what-type-is-it',
        text: 'Return the type of `signup_date` from one customer row',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 1) && answerIs(result, 'text'),
      },
      {
        id: 'the-impossible-cast',
        text: 'Convert the text `banana` to an integer and see what comes back instead of an error',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 0),
      },
    ],
    solution: [
      "SELECT '10' < '9'",
      "SELECT CAST('10' AS INTEGER) < 9",
      'SELECT typeof(signup_date) FROM customers LIMIT 1',
      "SELECT CAST('banana' AS INTEGER)",
    ],
  },
  quiz: [
    {
      id: 'why-text-compares-oddly',
      question: "Why is `'10' < '9'` true?",
      options: [
        'Because text is compared character by character, and `1` comes before `9`',
        'Because 10 has fewer characters',
        'Because the database converts both to numbers',
        'It is not true, it returns an error',
      ],
      answer: 0,
      explain: 'The comparison stops at the first difference, and length never enters into it.',
    },
    {
      id: 'booleans-here',
      question: 'How does this database return true and false?',
      options: ['`true` and `false`', '`yes` and `no`', '`t` and `f`', '`1` and `0`'],
      answer: 3,
      explain: 'There is no boolean type. PostgreSQL prints `t` and `f` for the same thing.',
    },
    {
      id: 'cast-nonsense',
      question: "What does `CAST('banana' AS INTEGER)` return here?",
      options: ['An error', '`0`', 'Empty', 'The text unchanged'],
      answer: 1,
      explain:
        'A zero, which vanishes into a total. PostgreSQL refuses it, which is the safer answer.',
    },
    {
      id: 'where-the-cast-goes',
      question: 'You want a division of two counts to keep its fraction. Where does the `CAST` go?',
      options: [
        'Around one of the counts, before the division happens',
        'Around the whole division',
        'Around the column names',
        'After the `FROM`',
      ],
      answer: 0,
      explain: 'Casting the answer is too late; the fraction was already discarded.',
    },
    {
      id: 'first-thing-to-check',
      question: 'A comparison returns something you did not expect. What do you check first?',
      options: [
        'The types of the two values',
        'Whether the table has an index',
        'The order of the columns',
        'The number of rows',
      ],
      answer: 0,
      explain:
        'A number stored as text sorts, compares and totals wrongly, and all three are quiet.',
    },
  ],
  recap: {
    points: [
      'Text is compared character by character, so `10` sorts before `9`.',
      'True and false come back as 1 and 0, because there is no boolean type here.',
      '`typeof()` reports the type of a value, which can differ between rows in this database.',
      '`CAST(value AS INTEGER)` converts, and is a third way to save a division.',
      'Converting text that is not a number gives 0 rather than an error, which hides in a total.',
    ],
    homework:
      "Run `SELECT '2' + '3'` and then `SELECT '2' || '3'`, and explain the two answers to yourself. Then check `typeof` on both results.",
  },
});
