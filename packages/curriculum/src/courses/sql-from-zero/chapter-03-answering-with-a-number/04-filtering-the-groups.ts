import { defineSqlLesson } from '../../../authoring';
import {
  errorMentions,
  failed,
  isSortedBy,
  rowCountIs,
  sqlPattern,
  succeeded,
  usesKeyword,
  valuesOf,
} from '../../../sql-checks';

/**
 * `HAVING`, taught as the answer to a failure rather than as a second filter.
 *
 * The learner is shown `WHERE count(*) > 200` failing before `HAVING` is named.
 * `misuse of aggregate: count()` is a real message and a good one, and meeting
 * it deliberately here is the difference between remembering a rule and
 * understanding it. Lesson 5 then supplies the reason.
 *
 * The pairing worth drilling is `WHERE` and `HAVING` in the same query, because
 * that is where the distinction stops being academic: one throws away rows
 * before the piles are made, and the other throws away whole piles afterwards.
 */
export default defineSqlLesson({
  slug: 'filtering-the-groups',
  title: 'Filtering the groups',
  summary: 'Use HAVING to drop whole groups from a result, and learn why WHERE cannot do it.',
  minutes: 10,
  objectives: [
    'Keep only the groups that meet a condition',
    'Use WHERE and HAVING in the same query and say what each one did',
    'Recognise the error a condition on an aggregate produces in WHERE',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Grouping the tickets gave four rows. Grouping the customers by country gave 23, and grouping by customer would give hundreds.',
    },
    {
      type: 'paragraph',
      text: 'Long grouped results are usually asking to be cut down to the ones that matter.',
    },
    { type: 'paragraph', text: 'The obvious attempt is the one you already know.' },
    {
      type: 'terminal',
      lines: [
        'SELECT priority, count(*) AS tickets FROM tickets',
        'WHERE count(*) > 200 GROUP BY priority',
      ],
    },
    { type: 'terminal', caption: 'The error', lines: ['misuse of aggregate: count()'] },
    {
      type: 'paragraph',
      text: 'It is refused, and the message is exact. A count is not something `WHERE` is able to look at.',
    },
    {
      type: 'paragraph',
      text: 'The reason is about timing, and lesson 5 lays it out properly. The short version: when `WHERE` runs, the groups do not exist yet, so there is nothing to count.',
    },
    { type: 'heading', text: '`HAVING` is the filter that runs late' },
    {
      type: 'paragraph',
      text: '`HAVING` does the same job after the groups have been made. It takes a condition and drops whole piles.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT priority, count(*) AS tickets FROM tickets',
        'GROUP BY priority HAVING count(*) > 200',
      ],
    },
    {
      type: 'table',
      headers: ['priority', 'tickets'],
      rows: [
        ['high', '202'],
        ['low', '211'],
        ['normal', '405'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Urgent is gone. Its 82 tickets were counted, the group was made, and then the whole group was dropped.',
    },
    {
      type: 'paragraph',
      text: 'Nothing was filtered out of the counts. `high` still reads 202, exactly as it did before.',
    },
    { type: 'heading', text: 'Finding the few that matter' },
    {
      type: 'paragraph',
      text: 'This is what turns a grouped result into an answer. Nine hundred tickets came from 330 customers, and some of those customers are having a much worse time than the rest.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT customer_id, count(*) AS tickets FROM tickets',
        'GROUP BY customer_id HAVING count(*) >= 14 ORDER BY tickets DESC',
      ],
    },
    {
      type: 'table',
      headers: ['customer_id', 'tickets'],
      rows: [
        ['376', '17'],
        ['39', '15'],
        ['201', '15'],
        ['53', '14'],
        ['104', '14'],
        ['212', '14'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Six customers out of four hundred. Without `HAVING` this result would be 330 rows and nobody would read it.',
    },
    { type: 'heading', text: 'Both filters, one query' },
    {
      type: 'paragraph',
      text: 'They are not alternatives. Most real reports use both, and each does something the other cannot.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT priority, count(*) AS open FROM tickets',
        'WHERE resolved_at IS NULL',
        'GROUP BY priority HAVING count(*) > 30',
      ],
    },
    {
      type: 'table',
      headers: ['priority', 'open'],
      rows: [
        ['high', '33'],
        ['low', '34'],
        ['normal', '58'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Read it in order. `WHERE` threw away every resolved ticket, the rest were piled up by priority, and `HAVING` dropped the piles smaller than 31.',
    },
    {
      type: 'paragraph',
      text: 'The urgent pile held 10 unresolved tickets, so it did not survive the second filter. It was never excluded from the counting.',
    },
    {
      type: 'note',
      text: 'A useful test when you are unsure which one you want: does the condition talk about one row, or about a whole group? `resolved_at IS NULL` is true or false for a single ticket, so it belongs in `WHERE`. `count(*) > 30` means nothing until there is a pile, so it belongs in `HAVING`.',
    },
    { type: 'heading', text: 'Where it sits' },
    {
      type: 'paragraph',
      text: '`HAVING` goes after `GROUP BY` and before `ORDER BY`. The full shape now runs to six parts.',
    },
    {
      type: 'terminal',
      lines: ['SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ...'],
    },
    {
      type: 'paragraph',
      text: 'That order is fixed, and it is not the order the database does the work in. The next lesson is about the difference.',
    },
  ],
  commands: [
    {
      command: 'HAVING condition',
      description: 'Drops whole groups after they are made. Goes after `GROUP BY`.',
    },
    {
      command: 'WHERE condition',
      description: 'Drops rows before any group exists. Cannot see an aggregate.',
    },
  ],
  drills: [
    {
      id: 'having-basic',
      prompt:
        'From `subscriptions`, return each `plan_id` with its number of subscriptions, named `subs`, keeping only the plans with more than 100.',
      answer:
        'SELECT plan_id, count(*) AS subs FROM subscriptions GROUP BY plan_id HAVING count(*) > 100',
      accept: [
        sqlPattern(
          'SELECT plan_id, count(*) AS subs FROM subscriptions GROUP BY plan_id HAVING count(*) > 100',
        ),
      ],
      reject: [
        'SELECT plan_id, count(*) AS subs FROM subscriptions WHERE count(*) > 100 GROUP BY plan_id',
        'SELECT plan_id, count(*) AS subs FROM subscriptions HAVING count(*) > 100',
      ],
      hint: 'The condition is about a group, so it cannot go in `WHERE`.',
      explain: '`HAVING` comes after `GROUP BY`, and it reads the counts that grouping produced.',
    },
    {
      id: 'having-position',
      prompt:
        'From `tickets`, return each `priority` with its count, named `tickets`, keeping only priorities with more than 200, sorted with the largest first.',
      answer:
        'SELECT priority, count(*) AS tickets FROM tickets GROUP BY priority HAVING count(*) > 200 ORDER BY tickets DESC',
      accept: [
        sqlPattern(
          'SELECT priority, count(*) AS tickets FROM tickets GROUP BY priority HAVING count(*) > 200 ORDER BY tickets DESC',
        ),
      ],
      reject: [
        'SELECT priority, count(*) AS tickets FROM tickets GROUP BY priority ORDER BY tickets DESC HAVING count(*) > 200',
        'SELECT priority, count(*) AS tickets FROM tickets HAVING count(*) > 200 GROUP BY priority',
      ],
      explain: 'The order is fixed: `GROUP BY`, then `HAVING`, then `ORDER BY`.',
    },
    {
      id: 'where-and-having',
      prompt:
        'From `tickets`, count the unresolved tickets per `priority` as `open`, keeping only priorities with more than 30 of them.',
      answer:
        'SELECT priority, count(*) AS open FROM tickets WHERE resolved_at IS NULL GROUP BY priority HAVING count(*) > 30',
      accept: [
        sqlPattern(
          'SELECT priority, count(*) AS open FROM tickets WHERE resolved_at IS NULL GROUP BY priority HAVING count(*) > 30',
        ),
      ],
      reject: [
        'SELECT priority, count(*) AS open FROM tickets GROUP BY priority HAVING count(*) > 30 AND resolved_at IS NULL',
        'SELECT priority, count(*) AS open FROM tickets WHERE resolved_at IS NULL AND count(*) > 30 GROUP BY priority',
      ],
      hint: 'One condition is about a ticket and the other is about a pile of them.',
      explain:
        'Unresolved describes one row, so `WHERE`. More than 30 describes a group, so `HAVING`.',
    },
    {
      id: 'having-many-tickets',
      prompt:
        'From `tickets`, return each `customer_id` with its ticket count, named `tickets`, for customers with 14 or more.',
      answer:
        'SELECT customer_id, count(*) AS tickets FROM tickets GROUP BY customer_id HAVING count(*) >= 14',
      accept: [
        sqlPattern(
          'SELECT customer_id, count(*) AS tickets FROM tickets GROUP BY customer_id HAVING count(*) >= 14',
        ),
      ],
      reject: [
        'SELECT customer_id, count(*) AS tickets FROM tickets GROUP BY customer_id HAVING count(*) > 14',
        'SELECT customer_id, count(*) AS tickets FROM tickets GROUP BY customer_id WHERE count(*) >= 14',
      ],
      explain:
        '"14 or more" includes 14, so the operator is `>=` and three customers depend on it.',
    },
  ],
  lab: {
    brief:
      'Find the customers your support team should be worried about. Meet the refusal first, so the fix means something, then build the report both filters are needed for.',
    objectives: [
      {
        id: 'meet-the-error',
        text: 'Try to filter `tickets` grouped by `customer_id` using a count inside `WHERE`, and see it refused',
        check: ({ result }) => failed(result) && errorMentions(result, 'aggregate'),
      },
      {
        id: 'busiest-customers',
        text: 'Return each `customer_id` with 10 or more tickets, and the count, named `tickets`',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 20) &&
          valuesOf(result, 'tickets').every((value) => Number(value) >= 10),
      },
      {
        id: 'busiest-still-open',
        text: 'Change it to count only the unresolved tickets, keeping the customers with 4 or more, sorted with the worst first',
        check: ({ result, statement }) =>
          succeeded(result) &&
          usesKeyword(statement, 'WHERE') &&
          usesKeyword(statement, 'HAVING') &&
          result.rows.length > 0 &&
          isSortedBy(result, result.columns[1] ?? '', 'desc'),
      },
    ],
    solution: [
      'SELECT customer_id, count(*) AS tickets FROM tickets WHERE count(*) >= 10 GROUP BY customer_id',
      'SELECT customer_id, count(*) AS tickets FROM tickets GROUP BY customer_id HAVING count(*) >= 10',
      'SELECT customer_id, count(*) AS open FROM tickets WHERE resolved_at IS NULL GROUP BY customer_id HAVING count(*) >= 4 ORDER BY open DESC',
    ],
    solutionMayFail: true,
  },
  quiz: [
    {
      id: 'which-filter',
      question: 'Which condition belongs in `HAVING` rather than `WHERE`?',
      options: [
        '`count(*) > 5`',
        "`status = 'active'`",
        '`resolved_at IS NULL`',
        "`country IN ('Spain', 'Italy')`",
      ],
      answer: 0,
      explain: 'A count describes a group. The other three are true or false for a single row.',
    },
    {
      id: 'having-effect-on-counts',
      question:
        'A group of 82 rows is dropped by `HAVING count(*) > 200`. What happens to the other counts?',
      options: [
        'They each lose 82',
        'They are recalculated without that group',
        'The query returns an error',
        'They are unchanged',
      ],
      answer: 3,
      explain:
        'The counts were finished before `HAVING` looked at them. It only removes whole rows.',
    },
    {
      id: 'aggregate-in-where',
      question: 'Why does `WHERE count(*) > 10` fail?',
      options: [
        'Counts have to be named with `AS` first',
        '`WHERE` only understands text and numbers',
        'When `WHERE` runs there are no groups yet, so there is nothing to count',
        'It needs brackets around the condition',
      ],
      answer: 2,
      explain: 'The next lesson puts the six steps in the order the database performs them.',
    },
    {
      id: 'clause-order',
      question: 'What is the written order of the parts?',
      options: [
        '`SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`',
        '`SELECT`, `FROM`, `HAVING`, `GROUP BY`, `WHERE`, `ORDER BY`',
        '`SELECT`, `FROM`, `GROUP BY`, `WHERE`, `HAVING`, `ORDER BY`',
        '`SELECT`, `WHERE`, `FROM`, `GROUP BY`, `ORDER BY`, `HAVING`',
      ],
      answer: 0,
      explain: 'Written in that order every time. Whether it runs in that order is another matter.',
    },
  ],
  recap: {
    points: [
      '`HAVING` drops whole groups after they have been made and counted.',
      '`WHERE` drops rows before any group exists, and cannot see an aggregate.',
      '`WHERE count(*) > 10` is refused with `misuse of aggregate`.',
      'Both can appear in one query, and most useful reports use both.',
      'The written order is `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`.',
    ],
    homework:
      'Group `invoices` by `subscription_id`, total the `amount` as `billed`, and keep only the subscriptions billed more than 400. Then add a `WHERE` that counts only the unpaid invoices, and say out loud what each of the two filters removed.',
  },
});
