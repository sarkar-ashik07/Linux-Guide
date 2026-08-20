import { defineSqlLesson } from '../../../authoring';
import { rowCountIs, sqlPattern, succeeded, valuesOf } from '../../../sql-checks';

/**
 * `AND`, `OR`, and the parentheses that stop them meaning the wrong thing.
 *
 * Precedence is taught rather than mentioned. `A OR B AND C` runs as
 * `A OR (B AND C)`, which is a wrong answer with no error attached — the same
 * shape as `LIMIT` without `ORDER BY` in Chapter 1.
 */
export default defineSqlLesson({
  slug: 'more-than-one-condition',
  title: 'More than one condition',
  summary:
    'Combine conditions with AND and OR, and use parentheses so the database groups them the way you meant.',
  minutes: 9,
  objectives: [
    'Require two conditions at once with `AND`',
    'Accept either of two conditions with `OR`',
    'Use parentheses to control how conditions group',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'One condition is rarely enough. `AND` and `OR` join them.',
    },
    { type: 'heading', text: 'Both must be true' },
    {
      type: 'paragraph',
      text: '`AND` keeps a row only when every condition holds.',
    },
    {
      type: 'terminal',
      lines: [
        "SELECT company FROM customers WHERE country = 'France' AND status = 'active' ORDER BY company",
      ],
    },
    {
      type: 'paragraph',
      text: 'Thirty-three customers are in France. Twenty-two of them are active, so twenty-two rows come back.',
    },
    {
      type: 'paragraph',
      text: 'Each `AND` can only make the answer smaller. Adding one never brings a row back.',
    },
    { type: 'heading', text: 'Either will do' },
    {
      type: 'paragraph',
      text: '`OR` keeps a row when at least one condition holds.',
    },
    {
      type: 'terminal',
      lines: [
        "SELECT company, country FROM customers WHERE country = 'France' OR country = 'Ireland' ORDER BY company",
      ],
    },
    {
      type: 'paragraph',
      text: 'Thirty-three in France and twelve in Ireland gives forty-five rows. Each `OR` can only make the answer bigger.',
    },
    {
      type: 'note',
      text: 'Say the condition out loud before writing it. "France or Ireland" is an `OR`. "In France and active" is an `AND`. English uses both words loosely and SQL does not.',
    },
    { type: 'heading', text: 'The trap' },
    {
      type: 'paragraph',
      text: 'Mixing the two without parentheses is where a query starts lying. Suppose you want active customers in France or Ireland.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT company FROM customers',
        "WHERE country = 'France' OR country = 'Ireland' AND status = 'active'",
      ],
    },
    {
      type: 'paragraph',
      text: 'That does not do it. `AND` binds tighter than `OR`, so the database reads it like this.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT company FROM customers',
        "WHERE country = 'France' OR (country = 'Ireland' AND status = 'active')",
      ],
    },
    {
      type: 'paragraph',
      text: 'Every French customer comes back, active or not. The `active` test was only ever applied to Ireland.',
    },
    {
      type: 'warning',
      text: 'No error is raised. The query runs and returns rows, and the rows are wrong. Parentheses are the only thing that fixes it.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT company FROM customers',
        "WHERE (country = 'France' OR country = 'Ireland') AND status = 'active'",
      ],
    },
    {
      type: 'paragraph',
      text: 'Now the country test is one condition and the status test is another. Both must hold.',
    },
    { type: 'heading', text: 'A habit worth forming' },
    {
      type: 'paragraph',
      text: 'Put parentheses around every `OR` you mix with an `AND`, even where they change nothing. They cost one character and they remove the question.',
    },
    {
      type: 'paragraph',
      text: 'Someone reading the query later cannot tell whether you knew the rule or got lucky. Parentheses tell them.',
    },
  ],
  commands: [
    { command: 'AND', description: 'Keeps a row only when both conditions hold.' },
    { command: 'OR', description: 'Keeps a row when at least one condition holds.' },
    { command: '( )', description: 'Groups conditions, so they are tested together.' },
  ],
  drills: [
    {
      id: 'and-two-conditions',
      prompt:
        'From `customers`, return `company` where the `country` is Canada and the `status` is `active`.',
      answer: "SELECT company FROM customers WHERE country = 'Canada' AND status = 'active'",
      accept: [
        sqlPattern("SELECT company FROM customers WHERE country = 'Canada' AND status = 'active'"),
      ],
      reject: [
        "SELECT company FROM customers WHERE country = 'Canada' OR status = 'active'",
        "SELECT company FROM customers WHERE country = 'Canada'",
      ],
      explain:
        'Every `AND` narrows the answer. Two conditions can only return fewer rows than one.',
    },
    {
      id: 'or-two-values',
      prompt:
        'From `tickets`, return `subject` where the `priority` is `high` or the `priority` is `urgent`.',
      answer: "SELECT subject FROM tickets WHERE priority = 'high' OR priority = 'urgent'",
      accept: [
        sqlPattern("SELECT subject FROM tickets WHERE priority = 'high' OR priority = 'urgent'"),
      ],
      reject: [
        "SELECT subject FROM tickets WHERE priority = 'high' AND priority = 'urgent'",
        "SELECT subject FROM tickets WHERE priority = 'high'",
      ],
      hint: 'A row cannot have two priorities at once, so `AND` would return nothing.',
      explain:
        'Writing `AND` here is the most common beginner mistake, because English says "high and urgent tickets".',
    },
    {
      id: 'parentheses',
      prompt:
        'From `customers`, return `company` for customers in Japan or Spain who are also `active`. Group the conditions so the status applies to both countries.',
      answer:
        "SELECT company FROM customers WHERE (country = 'Japan' OR country = 'Spain') AND status = 'active'",
      accept: [
        sqlPattern(
          "SELECT company FROM customers WHERE (country = 'Japan' OR country = 'Spain') AND status = 'active'",
        ),
      ],
      reject: [
        "SELECT company FROM customers WHERE country = 'Japan' OR country = 'Spain' AND status = 'active'",
        "SELECT company FROM customers WHERE country = 'Japan' AND country = 'Spain'",
      ],
      hint: 'The two country tests belong together inside brackets.',
      explain:
        'Without the brackets the status test would apply to Spain alone, and every Japanese customer would come back.',
    },
  ],
  lab: {
    brief:
      'Build one filter in stages. Start with a country, add a second country, then require a status of both — checking after each step that the answer moved the way you expected.',
    objectives: [
      {
        id: 'two-countries',
        text: 'Return `company` and `country` for every customer in Italy or Poland',
        check: ({ result }) => {
          const countries = new Set(valuesOf(result, 'country').map((v) => String(v).trim()));
          return (
            succeeded(result) &&
            result.rows.length > 0 &&
            countries.size === 2 &&
            countries.has('Italy') &&
            countries.has('Poland')
          );
        },
      },
      {
        id: 'two-countries-active',
        text: 'Narrow that to only the ones whose `status` is `active`',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 15),
      },
    ],
    solution: [
      "SELECT company, country FROM customers WHERE country = 'Italy' OR country = 'Poland'",
      "SELECT company, country FROM customers WHERE (country = 'Italy' OR country = 'Poland') AND status = 'active'",
    ],
  },
  quiz: [
    {
      id: 'and-narrows',
      question: 'A query returns 40 rows. You add another condition with `AND`. What can happen?',
      options: [
        'The count can go up or down',
        'The count stays the same or falls',
        'The count stays the same or rises',
        'It always halves',
      ],
      answer: 1,
      explain:
        '`AND` can only remove rows. If the new condition holds for all 40, nothing changes.',
    },
    {
      id: 'binding',
      question: 'In `WHERE a = 1 OR b = 2 AND c = 3`, which pair is grouped first?',
      options: [
        '`a` and `b`',
        'They are tested left to right',
        '`b` and `c`',
        'None, it is an error',
      ],
      answer: 2,
      explain: '`AND` binds tighter than `OR`, so it becomes `a = 1 OR (b = 2 AND c = 3)`.',
    },
    {
      id: 'impossible-and',
      question: "Why does `WHERE priority = 'high' AND priority = 'urgent'` return nothing?",
      options: [
        'Priorities cannot be compared with `=`',
        'You cannot name the same column twice',
        '`AND` only works on numbers',
        'No single row can hold both values at once',
      ],
      answer: 3,
      explain:
        'Each condition is tested against one row at a time, and a row has exactly one priority.',
    },
    {
      id: 'why-parentheses',
      question: 'Why put parentheses around an `OR` even when they change nothing?',
      options: [
        'A reader cannot otherwise tell whether you knew the rule',
        'The query runs faster',
        'SQL requires it in newer versions',
        'It stops the column being renamed',
      ],
      answer: 0,
      explain: 'They cost one character and remove a question the next reader would have to ask.',
    },
  ],
  recap: {
    points: [
      '`AND` keeps a row only when both conditions hold, so it can only narrow the answer.',
      '`OR` keeps a row when either holds, so it can only widen it.',
      '`AND` binds tighter than `OR`, so a mixed condition groups the `AND` first.',
      'Getting that wrong produces wrong rows and no error at all.',
      'Bracket every `OR` you mix with an `AND`, whether it needs it or not.',
    ],
    homework:
      'Write a query for tickets that are `urgent` or `high` priority and were opened in 2026. Run it once without brackets and once with them, and compare how many rows each returns.',
  },
});
