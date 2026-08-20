import type { SqlChapterTestInput } from '../../../authoring';
import { isSortedBy, rowCountIs, sqlPattern, succeeded, valuesOf } from '../../../sql-checks';

/**
 * The gate at the end of Chapter 2.
 *
 * Two items carry the chapter. One asks what happens to the rows a `!=` drops,
 * and one asks which pair an unbracketed `AND` groups — both are mistakes that
 * return rows rather than errors, and neither is asked the way the lesson
 * asked it.
 *
 * The terminal stage narrows one table in three steps, so a learner cannot
 * reach the last goal without the filter from the first.
 */
const test: SqlChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'quotes-decide-meaning',
      question:
        'A query has `WHERE status = active` and returns `no such column: active`. What is wrong?',
      options: [
        'The status column is empty for every row',
        'Without quotes, `active` is read as a column name',
        '`status` needs to appear in the `SELECT` as well',
        'The comparison needs two equals signs',
      ],
      answer: 1,
      explain: 'Single quotes are what mark something as a value rather than a name.',
    },
    {
      kind: 'command',
      id: 'test-in-set',
      prompt:
        'From `customers`, return `company` where the `status` is `trial` or `churned`. Name the column once.',
      answer: "SELECT company FROM customers WHERE status IN ('trial', 'churned')",
      accept: [sqlPattern("SELECT company FROM customers WHERE status IN ('trial', 'churned')")],
      reject: [
        "SELECT company FROM customers WHERE status = 'trial' OR status = 'churned'",
        "SELECT company FROM customers WHERE status IN 'trial', 'churned'",
      ],
      explain: '`IN` is the chain of `OR`s written once, and it groups without extra brackets.',
    },
    {
      kind: 'quiz',
      id: 'missing-rows',
      question:
        'A column holds a date for some rows and nothing for others. You filter it with `!=` and fewer rows come back than you expected. Why?',
      options: [
        'The empty rows were deleted',
        '`!=` only works on numbers',
        'A comparison against an empty value is unknown, and `WHERE` keeps only what is true',
        'The rows were removed as duplicates',
      ],
      answer: 2,
      explain: 'Adding `OR <column> IS NULL` is what brings them back, and you have to ask for it.',
    },
    {
      kind: 'command',
      id: 'test-is-null',
      prompt:
        'From `subscriptions`, return `id` for every subscription that has not been cancelled.',
      answer: 'SELECT id FROM subscriptions WHERE cancelled_at IS NULL',
      accept: [sqlPattern('SELECT id FROM subscriptions WHERE cancelled_at IS NULL')],
      reject: [
        'SELECT id FROM subscriptions WHERE cancelled_at = NULL',
        'SELECT id FROM subscriptions WHERE cancelled_at IS NOT NULL',
        "SELECT id FROM subscriptions WHERE cancelled_at = ''",
      ],
      explain:
        'Not cancelled means the box is empty, and `IS NULL` is the only test that finds it.',
    },
    {
      kind: 'quiz',
      id: 'grouping-conditions',
      question:
        'You want customers in Spain or Italy who are also active. Which condition does that?',
      options: [
        "`country = 'Spain' OR country = 'Italy' AND status = 'active'`",
        "`(country = 'Spain' OR country = 'Italy') AND status = 'active'`",
        "`country = 'Spain' AND country = 'Italy' AND status = 'active'`",
        "`country IN ('Spain', 'Italy') OR status = 'active'`",
      ],
      answer: 1,
      explain:
        'Without the brackets the status test would apply to Italy alone, and every Spanish customer would come back.',
    },
    {
      kind: 'command',
      id: 'test-like-pattern',
      prompt:
        'From `customers`, return `company` for every company whose name contains `Motors` anywhere.',
      answer: "SELECT company FROM customers WHERE company LIKE '%Motors%'",
      accept: [sqlPattern("SELECT company FROM customers WHERE company LIKE '%Motors%'")],
      reject: [
        "SELECT company FROM customers WHERE company LIKE 'Motors%'",
        "SELECT company FROM customers WHERE company = '%Motors%'",
        "SELECT company FROM customers WHERE company LIKE 'Motors'",
      ],
      explain: 'A `%` on each side allows any text before and after, including none.',
    },
    {
      kind: 'quiz',
      id: 'distinct-scope',
      question: '`SELECT DISTINCT country, status` returns what?',
      options: [
        'Every country, then every status, in one column',
        'Only rows where country and status hold the same text',
        'Each pairing of a country with a status that occurs',
        'The first row for each country',
      ],
      answer: 2,
      explain:
        'One `DISTINCT` covers the whole list, so a row repeats only if every column matches.',
    },
    {
      kind: 'quiz',
      id: 'between-ends',
      question: '`BETWEEN 10 AND 20` matches a price of exactly 20. True or false?',
      options: [
        'True, both ends are included',
        'False, the upper end is excluded',
        'Only for whole numbers',
        'Only when sorted',
      ],
      answer: 0,
      explain: 'Both ends are included, which is why a range of 1 to 10 holds ten values.',
    },
  ],
  lab: {
    brief:
      'Three results, narrowing as they go. Nothing here says which words to use — only what must be true when you are finished.',
    objectives: [
      {
        id: 'churned-customers',
        text: 'Return the `company` and `country` of every customer whose `status` is `churned`',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 121) &&
          valuesOf(result, 'company').length === 121,
      },
      {
        id: 'churned-in-two-countries',
        text: 'Narrow that to the churned customers in the United Kingdom or Sweden',
        check: ({ result }) => {
          const countries = new Set(
            valuesOf(result, 'country').map((value) => String(value).trim()),
          );
          return (
            succeeded(result) &&
            result.rows.length > 0 &&
            countries.size <= 2 &&
            [...countries].every((country) => country === 'United Kingdom' || country === 'Sweden')
          );
        },
      },
      {
        id: 'unresolved-urgent',
        text: 'Return the `subject` of every ticket that is `urgent` and still unresolved, sorted by subject',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 10) && isSortedBy(result, 'subject', 'asc'),
      },
    ],
    solution: [
      "SELECT company, country FROM customers WHERE status = 'churned'",
      "SELECT company, country FROM customers WHERE status = 'churned' AND country IN ('United Kingdom', 'Sweden')",
      "SELECT subject FROM tickets WHERE priority = 'urgent' AND resolved_at IS NULL ORDER BY subject",
    ],
  },
};

export default test;
