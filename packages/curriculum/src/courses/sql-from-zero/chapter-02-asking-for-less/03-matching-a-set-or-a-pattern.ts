import { defineSqlLesson } from '../../../authoring';
import { isSortedBy, rowCountIs, sqlPattern, succeeded, valuesOf } from '../../../sql-checks';

/**
 * `IN`, `BETWEEN` and `LIKE` — three shorthands for conditions that would
 * otherwise be long.
 *
 * `IN` earns its place by replacing a chain of `OR`s the learner has just spent
 * a lesson writing, so it arrives as a relief rather than as more syntax.
 */
export default defineSqlLesson({
  slug: 'matching-a-set-or-a-pattern',
  title: 'Matching a set or a pattern',
  summary:
    'Replace long chains of OR with IN, match a range with BETWEEN, and match part of a piece of text with LIKE.',
  minutes: 9,
  objectives: [
    'Match any of several values with `IN`',
    'Match a range of values with `BETWEEN`',
    'Match part of a piece of text with `LIKE`',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'The last lesson built long conditions out of `OR`. Three shorthands make the common cases shorter.',
    },
    { type: 'heading', text: 'Any of these values' },
    {
      type: 'paragraph',
      text: 'Checking one column against several values needs an `OR` for each one.',
    },
    {
      type: 'terminal',
      lines: ["SELECT company FROM customers WHERE country = 'Ireland' OR country = 'Canada'"],
    },
    { type: 'paragraph', text: '`IN` says the same thing with the column named once.' },
    {
      type: 'terminal',
      lines: [
        "SELECT company, country FROM customers WHERE country IN ('Ireland', 'Canada') ORDER BY company",
      ],
    },
    {
      type: 'table',
      headers: ['company', 'country'],
      rows: [
        ['Beacon Retail', 'Canada'],
        ['Beacon Studios', 'Canada'],
        ['Clearwater Security', 'Canada'],
        ['Cobalt Biotech', 'Canada'],
      ],
    },
    {
      type: 'paragraph',
      text: 'That is the first four of thirty-four rows: twelve in Ireland and twenty-two in Canada.',
    },
    {
      type: 'paragraph',
      text: 'The values go in brackets, separated by commas. Text values still need their quotes.',
    },
    {
      type: 'note',
      text: '`IN` is exactly a chain of `OR`s, so it carries the same grouping. Mixing it with an `AND` needs no extra brackets, because the brackets are already there.',
    },
    { type: 'heading', text: 'Anything between two values' },
    {
      type: 'paragraph',
      text: '`BETWEEN` matches a range. Both ends are included.',
    },
    {
      type: 'terminal',
      lines: ['SELECT name, monthly_price FROM plans WHERE monthly_price BETWEEN 19 AND 49'],
    },
    {
      type: 'table',
      headers: ['name', 'monthly_price'],
      rows: [
        ['Starter', '19'],
        ['Pro', '49'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Both 19 and 49 came back, so `BETWEEN 19 AND 49` means the same as `>= 19 AND <= 49`.',
    },
    {
      type: 'warning',
      text: 'Both ends being included catches people out. A range of `BETWEEN 1 AND 10` holds ten values, not nine.',
    },
    {
      type: 'paragraph',
      text: 'The smaller value goes first. Written the other way round it matches nothing, and raises no error.',
    },
    { type: 'heading', text: 'Part of a piece of text' },
    {
      type: 'paragraph',
      text: '`=` matches the whole value. `LIKE` matches a pattern, using two wildcards.',
    },
    {
      type: 'table',
      headers: ['Wildcard', 'Matches'],
      rows: [
        ['`%`', 'Any run of characters, including none'],
        ['`_`', 'Exactly one character'],
      ],
    },
    {
      type: 'terminal',
      lines: ["SELECT company FROM customers WHERE company LIKE '%Logistics' ORDER BY company"],
    },
    {
      type: 'table',
      headers: ['company'],
      rows: [
        ['Ashgrove Logistics'],
        ['Bluepeak Logistics'],
        ['Brightline Logistics'],
        ['Clearwater Logistics'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The first four of twenty-four. The `%` stands for whatever comes before the word.',
    },
    {
      type: 'paragraph',
      text: 'Where the `%` sits changes the question. `%Logistics` ends with it, `Logistics%` starts with it, and `%Logistics%` holds it anywhere.',
    },
    {
      type: 'paragraph',
      text: 'The underscore matches one character and no more.',
    },
    { type: 'terminal', lines: ["SELECT name FROM plans WHERE name LIKE 'Pr_'"] },
    { type: 'table', headers: ['name'], rows: [['Pro']] },
    {
      type: 'note',
      text: 'On SQLite, `LIKE` ignores capitals for ordinary letters, so `%logistics` finds the same rows. PostgreSQL does not, and uses `ILIKE` for that. This is one of the few places the engines genuinely disagree.',
    },
  ],
  commands: [
    { command: 'IN', description: 'Matches any value in a bracketed list.' },
    { command: 'BETWEEN', description: 'Matches a range, including both ends.' },
    { command: 'LIKE', description: 'Matches a text pattern built from `%` and `_`.' },
  ],
  drills: [
    {
      id: 'in-list',
      prompt:
        'From `tickets`, return `subject` where the `priority` is `high`, `urgent` or `normal`. Use one condition.',
      answer: "SELECT subject FROM tickets WHERE priority IN ('high', 'urgent', 'normal')",
      accept: [
        sqlPattern("SELECT subject FROM tickets WHERE priority IN ('high', 'urgent', 'normal')"),
      ],
      reject: [
        "SELECT subject FROM tickets WHERE priority = 'high' OR priority = 'urgent' OR priority = 'normal'",
        "SELECT subject FROM tickets WHERE priority IN 'high', 'urgent', 'normal'",
      ],
      hint: 'The values go inside one pair of brackets, separated by commas.',
      explain:
        'The column is named once. With four or five values that is the difference between readable and not.',
    },
    {
      id: 'between-range',
      prompt: 'From `plans`, return `name` where `monthly_price` is from 0 to 49, ends included.',
      answer: 'SELECT name FROM plans WHERE monthly_price BETWEEN 0 AND 49',
      accept: [sqlPattern('SELECT name FROM plans WHERE monthly_price BETWEEN 0 AND 49')],
      reject: [
        'SELECT name FROM plans WHERE monthly_price BETWEEN 49 AND 0',
        'SELECT name FROM plans WHERE monthly_price > 0 AND monthly_price < 49',
      ],
      explain:
        'Smaller value first. The other way round matches nothing and says nothing about why.',
    },
    {
      id: 'like-prefix',
      prompt:
        'From `customers`, return `company` for every company whose name starts with `Aldergate`.',
      answer: "SELECT company FROM customers WHERE company LIKE 'Aldergate%'",
      accept: [sqlPattern("SELECT company FROM customers WHERE company LIKE 'Aldergate%'")],
      reject: [
        "SELECT company FROM customers WHERE company LIKE '%Aldergate'",
        "SELECT company FROM customers WHERE company = 'Aldergate%'",
        "SELECT company FROM customers WHERE company LIKE 'Aldergate'",
      ],
      hint: 'The wildcard goes where the unknown part is.',
      explain:
        'With `=` the `%` would be treated as an ordinary character, and nothing would match.',
    },
  ],
  lab: {
    brief:
      'Three shorthands, three questions. Each one could be written with `OR` and comparisons instead — write it the short way, and check the row count is what you expected.',
    objectives: [
      {
        id: 'in-three-countries',
        text: 'Return `company` and `country` for customers in Spain, Italy or Japan, using one condition',
        check: ({ statement, result }) => {
          const countries = new Set(valuesOf(result, 'country').map((v) => String(v).trim()));
          return (
            succeeded(result) &&
            /\bIN\b/i.test(statement) &&
            countries.size === 3 &&
            countries.has('Spain') &&
            countries.has('Italy') &&
            countries.has('Japan')
          );
        },
      },
      {
        id: 'like-suffix',
        text: 'Return `company` for every company whose name ends in `Analytics`, sorted alphabetically',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 13) &&
          isSortedBy(result, 'company', 'asc') &&
          valuesOf(result, 'company').every((value) => String(value).endsWith('Analytics')),
      },
    ],
    solution: [
      "SELECT company, country FROM customers WHERE country IN ('Spain', 'Italy', 'Japan')",
      "SELECT company FROM customers WHERE company LIKE '%Analytics' ORDER BY company",
    ],
  },
  quiz: [
    {
      id: 'in-equals-or',
      question: "What is `country IN ('France', 'Spain')` the same as?",
      options: [
        "`country = 'France' AND country = 'Spain'`",
        "`country = 'France' OR country = 'Spain'`",
        "`country BETWEEN 'France' AND 'Spain'`",
        "`country LIKE 'France%Spain'`",
      ],
      answer: 1,
      explain: '`IN` is a chain of `OR`s with the column named once, and it groups the same way.',
    },
    {
      id: 'between-inclusive',
      question: 'How many whole numbers does `BETWEEN 1 AND 10` match?',
      options: ['Eight', 'Nine', 'Ten', 'Eleven'],
      answer: 2,
      explain: 'Both ends are included, so 1 and 10 both match.',
    },
    {
      id: 'wildcard-meaning',
      question: 'What does `_` match in a `LIKE` pattern?',
      options: [
        'A space',
        'Any run of characters',
        'Nothing, it is an ordinary underscore',
        'Exactly one character',
      ],
      answer: 3,
      explain:
        '`%` is the one that matches a run. `_` is exactly one, which makes it good for fixed-length codes.',
    },
    {
      id: 'like-position',
      question: 'Which pattern finds companies with `Foods` anywhere in the name?',
      options: ['`%Foods%`', '`Foods%`', '`%Foods`', '`_Foods_`'],
      answer: 0,
      explain: 'A `%` on both sides allows any text before and after, including none at all.',
    },
  ],
  recap: {
    points: [
      '`IN` matches any value in a bracketed list, and replaces a chain of `OR`s.',
      '`BETWEEN` matches a range and includes both ends.',
      'The smaller value goes first in a `BETWEEN`, or it matches nothing.',
      '`LIKE` matches a pattern, where `%` is any run of characters and `_` is exactly one.',
      'On SQLite `LIKE` ignores capitals. PostgreSQL does not, and that is a real difference.',
    ],
    homework:
      'Write one query returning every customer whose company name contains `Logistics` and whose country is one of three you choose. Use `LIKE` and `IN` together, and count the rows by eye.',
  },
});
