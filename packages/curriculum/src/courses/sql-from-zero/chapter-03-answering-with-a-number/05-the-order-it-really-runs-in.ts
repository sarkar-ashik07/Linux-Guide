import { defineSqlLesson } from '../../../authoring';
import {
  columnsAre,
  errorMentions,
  failed,
  isSortedBy,
  rowCountIs,
  sqlPattern,
  succeeded,
  usesKeyword,
} from '../../../sql-checks';

/**
 * The lesson the chapter was built to arrive at.
 *
 * Every refusal in lessons 3 and 4 is one fact seen from a different side: the
 * parts of a query do not run in the order they are written. Taught first this
 * would be six words to memorise. Taught last it is an explanation for things
 * the learner has already had refused, which is the difference between knowing
 * the rule and being able to derive it.
 *
 * The alias divergence is measured, not assumed. This engine **allows** an
 * alias for a plain column inside `WHERE`, where PostgreSQL and MySQL refuse
 * one. The blueprint for this chapter had it the other way round, and teaching
 * the plan rather than the engine would have had the learner watch a supposed
 * error succeed. An alias for an *aggregate* is still refused, because
 * resolving the name does not move the counting any earlier.
 */
export default defineSqlLesson({
  slug: 'the-order-it-really-runs-in',
  title: 'The order it really runs in',
  summary:
    'Learn the order a query is actually performed in, and use it to explain every grouping error you have met.',
  minutes: 11,
  objectives: [
    'State the order the six parts of a query are performed in',
    'Explain why an aggregate is refused in WHERE but allowed in HAVING',
    'Predict which parts of a query can use a name made by AS',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You have had two things refused in this chapter, and both refusals have the same cause.',
    },
    {
      type: 'paragraph',
      text: 'A query is written in one order and performed in another. Here is the order it is written in:',
    },
    {
      type: 'terminal',
      lines: ['SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ...'],
    },
    { type: 'paragraph', text: 'And here is the order the database does the work in:' },
    {
      type: 'table',
      headers: ['Step', 'Part', 'What it does'],
      rows: [
        ['1', '`FROM`', 'Fetches the table'],
        ['2', '`WHERE`', 'Throws away rows'],
        ['3', '`GROUP BY`', 'Piles up the rows that are left'],
        ['4', '`HAVING`', 'Throws away whole piles'],
        ['5', '`SELECT`', 'Works out the columns, and names them'],
        ['6', '`ORDER BY`', 'Sorts what is left'],
      ],
    },
    {
      type: 'paragraph',
      text: '`SELECT` is written first and performed fifth. That single fact explains the rest of this lesson.',
    },
    { type: 'heading', text: 'Why a count is refused in `WHERE`' },
    {
      type: 'paragraph',
      text: '`WHERE` is step 2 and grouping is step 3. When `WHERE` runs, there are no piles.',
    },
    {
      type: 'paragraph',
      text: 'A count with nothing to count is not a small number. It is a question that cannot be asked yet, and the database says so.',
    },
    {
      type: 'terminal',
      lines: ['SELECT count(*) AS n FROM tickets WHERE count(*) > 5'],
    },
    { type: 'terminal', caption: 'The error', lines: ['misuse of aggregate: count()'] },
    {
      type: 'paragraph',
      text: '`HAVING` is step 4, which is after the piles exist. The same condition is fine there, and that is the whole reason `HAVING` exists.',
    },
    {
      type: 'paragraph',
      text: 'Naming the count with `AS` does not help. `SELECT` is step 5, so the name is made after both filters have run.',
    },
    { type: 'heading', text: 'Why `ORDER BY` can use a name that `WHERE` cannot' },
    {
      type: 'paragraph',
      text: 'Sorting is step 6, the last thing that happens. By then `SELECT` has run and the names it made exist.',
    },
    {
      type: 'terminal',
      lines: ['SELECT priority, count(*) AS n FROM tickets', 'GROUP BY priority ORDER BY n DESC'],
    },
    {
      type: 'table',
      headers: ['priority', 'n'],
      rows: [
        ['normal', '405'],
        ['low', '211'],
        ['high', '202'],
        ['urgent', '82'],
      ],
    },
    {
      type: 'paragraph',
      text: 'That is why `ORDER BY n` works without writing `count(*)` a second time. The column called `n` is a real thing by the time sorting starts.',
    },
    { type: 'heading', text: 'One place this database is more relaxed than most' },
    {
      type: 'paragraph',
      text: 'By the order above, `WHERE` should not be able to see a name that `SELECT` has not made yet. This engine allows it anyway.',
    },
    {
      type: 'terminal',
      lines: ["SELECT company AS name FROM customers WHERE name = 'Redwood Biotech'"],
    },
    { type: 'table', headers: ['name'], rows: [['Redwood Biotech']] },
    {
      type: 'paragraph',
      text: 'It ran. SQLite resolves the name back to the column it stands for and carries on.',
    },
    {
      type: 'note',
      text: 'PostgreSQL and MySQL refuse this, with a message saying the column `name` does not exist. Write `WHERE company = ...` instead and the query works everywhere. This is the first place in the course where a query that runs here would fail elsewhere, and it is worth the habit.',
    },
    {
      type: 'paragraph',
      text: 'The relaxation has a limit. An alias for a count is still refused in `WHERE`, because resolving a name does not make the counting happen any earlier.',
    },
    { type: 'heading', text: 'Reading a query in the right order' },
    {
      type: 'paragraph',
      text: 'This is a habit worth building. Given a query you did not write, read it from `FROM` rather than from `SELECT`.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT priority, count(*) AS open FROM tickets',
        'WHERE resolved_at IS NULL',
        'GROUP BY priority HAVING count(*) > 30 ORDER BY open DESC',
      ],
    },
    {
      type: 'table',
      headers: ['priority', 'open'],
      rows: [
        ['normal', '58'],
        ['low', '34'],
        ['high', '33'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Take the tickets. Keep the unresolved ones. Pile them by priority. Drop the piles of 30 or fewer. Show the priority and the count, calling the count `open`. Sort by it, largest first.',
    },
    {
      type: 'paragraph',
      text: 'Six sentences, six steps, in the order they happen. Every question about what a grouped query returns is answerable this way.',
    },
  ],
  commands: [
    {
      command: 'FROM → WHERE → GROUP BY',
      description: 'Steps 1 to 3. Rows are chosen, then piled up.',
    },
    {
      command: 'HAVING → SELECT → ORDER BY',
      description: 'Steps 4 to 6. Piles are dropped, columns are named, rows are sorted.',
    },
  ],
  drills: [
    {
      id: 'move-to-having',
      prompt:
        'This is refused: `SELECT plan_id, count(*) AS subs FROM subscriptions WHERE count(*) > 100 GROUP BY plan_id`. Write the version that works.',
      answer:
        'SELECT plan_id, count(*) AS subs FROM subscriptions GROUP BY plan_id HAVING count(*) > 100',
      accept: [
        sqlPattern(
          'SELECT plan_id, count(*) AS subs FROM subscriptions GROUP BY plan_id HAVING count(*) > 100',
        ),
      ],
      reject: [
        'SELECT plan_id, count(*) AS subs FROM subscriptions WHERE subs > 100 GROUP BY plan_id',
        'SELECT plan_id, count(*) AS subs FROM subscriptions GROUP BY plan_id WHERE count(*) > 100',
      ],
      hint: 'The condition has to wait until the piles exist.',
      explain:
        'Step 2 has no groups to count. Step 4 does, and that is where the condition belongs.',
    },
    {
      id: 'sort-by-alias',
      prompt:
        'From `customers`, return each `status` with its count named `customers`, sorted with the largest first.',
      answer:
        'SELECT status, count(*) AS customers FROM customers GROUP BY status ORDER BY customers DESC',
      accept: [
        sqlPattern(
          'SELECT status, count(*) AS customers FROM customers GROUP BY status ORDER BY customers DESC',
        ),
      ],
      reject: [
        'SELECT status, count(*) AS customers FROM customers ORDER BY customers DESC GROUP BY status',
        'SELECT status, count(*) AS customers FROM customers GROUP BY status ORDER BY count DESC',
      ],
      explain: 'Sorting is step 6, so the name made in step 5 is available to it.',
    },
    {
      id: 'portable-where',
      prompt:
        'From `customers`, return `company` renamed to `name` for the customer in `Redwood Biotech`, filtering in the way that works on every database.',
      answer: "SELECT company AS name FROM customers WHERE company = 'Redwood Biotech'",
      accept: [
        sqlPattern("SELECT company AS name FROM customers WHERE company = 'Redwood Biotech'"),
      ],
      reject: [
        "SELECT company AS name FROM customers WHERE name = 'Redwood Biotech'",
        "SELECT company FROM customers WHERE company = 'Redwood Biotech'",
      ],
      hint: '`WHERE` runs before the new name is made, so filter on the real column.',
      explain:
        'This engine would accept the alias. PostgreSQL and MySQL would not, and the habit costs nothing.',
    },
    {
      id: 'both-filters-ordered',
      prompt:
        'From `invoices`, total the `amount` per `subscription_id` as `billed`, counting only unpaid invoices, keeping subscriptions billed over 200, largest first.',
      answer:
        'SELECT subscription_id, sum(amount) AS billed FROM invoices WHERE paid_at IS NULL GROUP BY subscription_id HAVING sum(amount) > 200 ORDER BY billed DESC',
      accept: [
        sqlPattern(
          'SELECT subscription_id, sum(amount) AS billed FROM invoices WHERE paid_at IS NULL GROUP BY subscription_id HAVING sum(amount) > 200 ORDER BY billed DESC',
        ),
      ],
      reject: [
        'SELECT subscription_id, sum(amount) AS billed FROM invoices WHERE paid_at IS NULL AND sum(amount) > 200 GROUP BY subscription_id ORDER BY billed DESC',
        'SELECT subscription_id, sum(amount) AS billed FROM invoices GROUP BY subscription_id HAVING sum(amount) > 200 AND paid_at IS NULL ORDER BY billed DESC',
      ],
      explain:
        'All six parts, in written order, doing their work in the other one. Unpaid is a row test and the total is a pile test.',
    },
  ],
  lab: {
    brief:
      'Prove the order to yourself. Get the refusal, fix it by moving the condition rather than changing it, then build the six-part query and read it back to yourself from `FROM`.',
    objectives: [
      {
        id: 'refused-in-where',
        text: 'Write a query on `invoices` that puts an aggregate in `WHERE`, and see it refused',
        check: ({ result }) => failed(result) && errorMentions(result, 'aggregate'),
      },
      {
        id: 'allowed-in-having',
        text: 'Move that condition to `HAVING` so the same query runs, grouped by `subscription_id`',
        check: ({ result, statement }) =>
          succeeded(result) &&
          usesKeyword(statement, 'HAVING') &&
          !usesKeyword(statement, 'ORDER BY') &&
          result.rows.length > 0,
      },
      {
        id: 'all-six-parts',
        text: 'Return `subscription_id` and the total unpaid `amount` as `billed`, for subscriptions owing more than 200, largest first',
        check: ({ result }) =>
          succeeded(result) &&
          columnsAre(result, ['subscription_id', 'billed']) &&
          rowCountIs(result, 7) &&
          isSortedBy(result, 'billed', 'desc'),
      },
    ],
    solution: [
      'SELECT subscription_id, sum(amount) AS billed FROM invoices WHERE sum(amount) > 200 GROUP BY subscription_id',
      'SELECT subscription_id, sum(amount) AS billed FROM invoices GROUP BY subscription_id HAVING sum(amount) > 200',
      'SELECT subscription_id, sum(amount) AS billed FROM invoices WHERE paid_at IS NULL GROUP BY subscription_id HAVING sum(amount) > 200 ORDER BY billed DESC',
    ],
    solutionMayFail: true,
  },
  quiz: [
    {
      id: 'select-position',
      question: 'Where does `SELECT` come in the order the work is done?',
      options: ['First', 'Second, after `FROM`', 'Fifth, after `HAVING`', 'Last'],
      answer: 2,
      explain: 'It is written first and performed fifth, which is the source of every rule here.',
    },
    {
      id: 'why-having-works',
      question: 'Why can `HAVING` use a count when `WHERE` cannot?',
      options: [
        '`HAVING` is a newer part of the language',
        '`WHERE` only accepts one condition',
        '`HAVING` re-reads the table',
        '`HAVING` runs after grouping, so the piles it counts exist',
      ],
      answer: 3,
      explain: 'Grouping is step 3. `WHERE` is step 2 and `HAVING` is step 4.',
    },
    {
      id: 'alias-availability',
      question: 'Which part of a query can always use a name made by `AS`?',
      options: ['`WHERE`', '`FROM`', '`ORDER BY`', 'None of them'],
      answer: 2,
      explain: 'Sorting happens last, so every name the query makes is available by then.',
    },
    {
      id: 'portable-habit',
      question:
        'A query filters on an alias in `WHERE` and runs here. What should you expect elsewhere?',
      options: [
        'PostgreSQL and MySQL may refuse it, saying the column does not exist',
        'The same result everywhere',
        'It will be slower but correct',
        'It will silently return every row',
      ],
      answer: 0,
      explain: 'Filter on the real column name and the query works on every database.',
    },
    {
      id: 'read-from-from',
      question: 'What is the most reliable way to read a grouped query you did not write?',
      options: [
        'Top to bottom, starting at `SELECT`',
        'Starting at `FROM`, in the order the work happens',
        'Starting at `ORDER BY` and working upwards',
        'Run it and see',
      ],
      answer: 1,
      explain: 'Six steps, six sentences, and the answer to what it returns falls out.',
    },
  ],
  recap: {
    points: [
      'The order performed is `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`.',
      '`SELECT` is written first and performed fifth.',
      'An aggregate is refused in `WHERE` because no group exists at step 2.',
      '`ORDER BY` can use a name made by `AS`, because it runs after `SELECT`.',
      'This engine allows an alias in `WHERE`. PostgreSQL and MySQL do not, so filter on the column.',
    ],
    homework:
      'Take the last query from the lab and read it aloud as six sentences, starting with the table. Then write the same report for `tickets` grouped by `customer_id`, and predict the number of rows before running it.',
  },
});
