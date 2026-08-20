import { defineSqlLesson } from '../../../authoring';
import { answerIs, hasColumns, rowCountIs, sqlPattern, succeeded } from '../../../sql-checks';

/**
 * `CASE WHEN`, and the trick that makes it earn its place.
 *
 * Banding values is the obvious use and the boring one. The reason this lesson
 * exists before Chapter 6 is `count(CASE WHEN ... THEN 1 END)`: counting a
 * subset without a `WHERE`, so several different subsets can be counted in one
 * pass. That is how a real dashboard row gets built, and it depends on
 * `COUNT(column)` skipping nulls — which Chapter 3 lesson 1 established and has
 * been waiting to be useful ever since.
 *
 * The missing `ELSE` is the trap. Without one the unmatched rows get null, and
 * a `sum` over that is fine while a `count(*)` over it is not.
 */
export default defineSqlLesson({
  slug: 'asking-if',
  title: 'Asking "if"',
  summary:
    'Use CASE WHEN to turn values into categories, and to count several different things in a single pass.',
  minutes: 11,
  objectives: [
    'Return a different value depending on a condition',
    'Group a report by a band you invented',
    'Count a subset without filtering the whole query',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Every function so far took a value and gave one back. `CASE` chooses between values, which is a different kind of tool.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT name, monthly_price,',
        '  CASE',
        "    WHEN monthly_price = 0 THEN 'free'",
        "    WHEN monthly_price < 50 THEN 'cheap'",
        "    ELSE 'dear'",
        '  END AS band',
        'FROM plans ORDER BY id',
      ],
    },
    {
      type: 'table',
      headers: ['name', 'monthly_price', 'band'],
      rows: [
        ['Free', '0', 'free'],
        ['Starter', '19', 'cheap'],
        ['Pro', '49', 'cheap'],
        ['Enterprise', '199', 'dear'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Read it top to bottom. The first `WHEN` that is true decides the answer, and the rest are not considered.',
    },
    {
      type: 'paragraph',
      text: 'That ordering matters. `WHEN monthly_price < 50` would have caught the free plan too, and it does not, because the line above it got there first.',
    },
    { type: 'heading', text: 'The parts' },
    {
      type: 'table',
      headers: ['Part', 'What it does'],
      rows: [
        ['`CASE`', 'Starts it'],
        ['`WHEN condition THEN value`', 'One branch. As many as you like'],
        ['`ELSE value`', 'What everything else gets. Optional'],
        ['`END`', 'Finishes it, and then `AS` names the column'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The conditions are the ones from Chapter 2. Anything that works in a `WHERE` works in a `WHEN`.',
    },
    { type: 'heading', text: 'Leaving out the ELSE' },
    {
      type: 'paragraph',
      text: 'The `ELSE` is optional, and without one the rows that match nothing get an empty value.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) AS rows_out, count(CASE WHEN monthly_price > 100 THEN 1 END) AS dear',
        'FROM plans',
      ],
    },
    { type: 'table', headers: ['rows_out', 'dear'], rows: [['4', '1']] },
    {
      type: 'paragraph',
      text: 'Four rows, one of them dear. The other three matched nothing, so they came back empty, and `count(column)` skipped them.',
    },
    {
      type: 'paragraph',
      text: 'That is not an accident to work around. It is the mechanism the next section is built on.',
    },
    { type: 'heading', text: 'Counting several things at once' },
    {
      type: 'paragraph',
      text: 'A `WHERE` filters the whole query, so counting three different subsets means three queries. Unless the condition moves inside the count.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) AS tickets,',
        "  count(CASE WHEN priority = 'urgent' THEN 1 END) AS urgent,",
        '  count(CASE WHEN resolved_at IS NULL THEN 1 END) AS unresolved',
        'FROM tickets',
      ],
    },
    {
      type: 'table',
      headers: ['tickets', 'urgent', 'unresolved'],
      rows: [['900', '82', '135']],
    },
    {
      type: 'paragraph',
      text: 'Three numbers, one pass, three different conditions. No `WHERE` could have produced this, because a `WHERE` applies to all of it.',
    },
    {
      type: 'paragraph',
      text: 'The `THEN 1` is arbitrary. Any value would do, because `count(column)` only asks whether the box is filled.',
    },
    {
      type: 'note',
      text: 'Never write `count(CASE WHEN ... THEN 1 ELSE 0 END)`. With an `ELSE 0` every row has a value, so the count is the row count and the answer is always wrong. Leave the `ELSE` out, or use `sum(CASE WHEN ... THEN 1 ELSE 0 END)`, which adds the zeroes to nothing.',
    },
    { type: 'heading', text: 'Grouping by a band you invented' },
    {
      type: 'paragraph',
      text: 'A `CASE` result is a column like any other, so it can be grouped by.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT CASE',
        "    WHEN amount < 25 THEN 'small'",
        "    WHEN amount < 100 THEN 'medium'",
        "    ELSE 'large'",
        '  END AS size,',
        '  count(*) AS invoices',
        'FROM invoices GROUP BY size ORDER BY invoices DESC',
      ],
    },
    {
      type: 'table',
      headers: ['size', 'invoices'],
      rows: [
        ['small', '904'],
        ['medium', '885'],
        ['large', '414'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Three bands that exist nowhere in the database. You decided the boundaries, and the report is about them.',
    },
    {
      type: 'paragraph',
      text: 'That is most of what turns a table into an answer somebody outside the team can read.',
    },
  ],
  commands: [
    {
      command: 'CASE WHEN ... THEN ... END',
      description: 'Chooses a value by condition. First true branch wins.',
    },
    {
      command: 'ELSE value',
      description: 'What the unmatched rows get. Without it they get nothing.',
    },
    {
      command: 'count(CASE WHEN ... THEN 1 END)',
      description: 'Counts a subset without filtering the whole query.',
    },
  ],
  drills: [
    {
      id: 'simple-case',
      prompt:
        'From `customers`, return `company` and a column named `state` that is `gone` when `status` is `churned` and `here` otherwise.',
      answer:
        "SELECT company, CASE WHEN status = 'churned' THEN 'gone' ELSE 'here' END AS state FROM customers",
      accept: [
        sqlPattern(
          "SELECT company, CASE WHEN status = 'churned' THEN 'gone' ELSE 'here' END AS state FROM customers",
        ),
      ],
      reject: [
        "SELECT company, CASE status = 'churned' THEN 'gone' ELSE 'here' END AS state FROM customers",
        "SELECT company, CASE WHEN status = 'churned' THEN 'gone' ELSE 'here' AS state FROM customers",
      ],
      hint: 'It needs `CASE`, `WHEN`, `THEN`, `ELSE` and `END`, then a name.',
      explain: 'The `END` is what closes it, and forgetting it is the usual mistake.',
    },
    {
      id: 'count-a-subset',
      prompt:
        'From `tickets`, return the row count as `tickets` and how many are `urgent` as `urgent`, without using `WHERE`.',
      answer:
        "SELECT count(*) AS tickets, count(CASE WHEN priority = 'urgent' THEN 1 END) AS urgent FROM tickets",
      accept: [
        sqlPattern(
          "SELECT count(*) AS tickets, count(CASE WHEN priority = 'urgent' THEN 1 END) AS urgent FROM tickets",
        ),
      ],
      reject: [
        "SELECT count(*) AS tickets, count(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) AS urgent FROM tickets",
        "SELECT count(*) AS tickets, count(*) AS urgent FROM tickets WHERE priority = 'urgent'",
      ],
      hint: 'Leave the `ELSE` out, so the rows that do not match come back empty.',
      explain: 'An `ELSE 0` fills every box, and then the count is 900 rather than 82.',
    },
    {
      id: 'group-by-a-band',
      prompt:
        'From `invoices`, band `amount` into `small` under 25 and `big` otherwise as `size`, with a count named `invoices`, grouped by the band.',
      answer:
        "SELECT CASE WHEN amount < 25 THEN 'small' ELSE 'big' END AS size, count(*) AS invoices FROM invoices GROUP BY size",
      accept: [
        sqlPattern(
          "SELECT CASE WHEN amount < 25 THEN 'small' ELSE 'big' END AS size, count(*) AS invoices FROM invoices GROUP BY size",
        ),
      ],
      reject: [
        "SELECT CASE WHEN amount < 25 THEN 'small' ELSE 'big' END AS size, count(*) AS invoices FROM invoices",
      ],
      explain:
        'The band is a column, so grouping by its name works exactly as it did on a real column.',
    },
    {
      id: 'order-matters',
      prompt:
        'From `plans`, return `name` and a `band` that is `free` when the price is 0, `cheap` under 50, and `dear` otherwise. Put the branches in the order that works.',
      answer:
        "SELECT name, CASE WHEN monthly_price = 0 THEN 'free' WHEN monthly_price < 50 THEN 'cheap' ELSE 'dear' END AS band FROM plans",
      accept: [
        sqlPattern(
          "SELECT name, CASE WHEN monthly_price = 0 THEN 'free' WHEN monthly_price < 50 THEN 'cheap' ELSE 'dear' END AS band FROM plans",
        ),
      ],
      reject: [
        "SELECT name, CASE WHEN monthly_price < 50 THEN 'cheap' WHEN monthly_price = 0 THEN 'free' ELSE 'dear' END AS band FROM plans",
      ],
      hint: 'The narrower condition has to come first, or the wider one swallows it.',
      explain:
        'With `< 50` first, the free plan is caught by it and the `free` branch is unreachable.',
    },
  ],
  lab: {
    brief:
      'Build one row of a dashboard: several different counts of the same table, side by side, from a single pass. Then band a column into categories that exist nowhere in the data.',
    objectives: [
      {
        id: 'one-condition',
        text: 'Return how many tickets are `urgent`, counted with a `CASE` and no `WHERE`',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 82),
      },
      {
        id: 'the-dashboard-row',
        text: 'Return the total, the urgent count and the unresolved count side by side, named `tickets`, `urgent` and `unresolved`',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 1) &&
          hasColumns(result, ['tickets', 'urgent', 'unresolved']),
      },
      {
        id: 'the-bands',
        text: 'Band `invoices` by `amount` into `small` under 25, `medium` under 100, and `large`, with a count, most first',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 3),
      },
      {
        id: 'the-trap',
        text: 'Now count the urgent tickets again with `THEN 1 ELSE 0` and see the answer it gives instead',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 900),
      },
    ],
    solution: [
      "SELECT count(CASE WHEN priority = 'urgent' THEN 1 END) FROM tickets",
      "SELECT count(*) AS tickets, count(CASE WHEN priority = 'urgent' THEN 1 END) AS urgent, count(CASE WHEN resolved_at IS NULL THEN 1 END) AS unresolved FROM tickets",
      "SELECT CASE WHEN amount < 25 THEN 'small' WHEN amount < 100 THEN 'medium' ELSE 'large' END AS size, count(*) AS invoices FROM invoices GROUP BY size ORDER BY invoices DESC",
      "SELECT count(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) FROM tickets",
    ],
  },
  quiz: [
    {
      id: 'first-match-wins',
      question: 'Two `WHEN` branches are both true for a row. What happens?',
      options: [
        'The last one wins',
        'The query is refused as ambiguous',
        'Both values are returned',
        'The first one wins and the rest are not considered',
      ],
      answer: 3,
      explain: 'Which is why the narrower condition has to be written above the wider one.',
    },
    {
      id: 'no-else',
      question: 'A `CASE` with no `ELSE` meets a row matching no branch. What does that row get?',
      options: ['An empty value', '`0`', "The text `'ELSE'`", 'The row is dropped'],
      answer: 0,
      explain: 'And that is what makes `count(CASE WHEN ... THEN 1 END)` count only the matches.',
    },
    {
      id: 'the-else-zero-trap',
      question: 'Why is `count(CASE WHEN x THEN 1 ELSE 0 END)` always wrong?',
      options: [
        'Zero is not a valid value',
        '`count` cannot take a `CASE`',
        'It needs a `GROUP BY`',
        'The `ELSE` fills every row, so the count is the row count',
      ],
      answer: 3,
      explain: 'Use `sum` with the zeroes, or `count` with no `ELSE`. Not `count` with an `ELSE`.',
    },
    {
      id: 'why-not-where',
      question: 'Why count a subset with `CASE` rather than filtering with `WHERE`?',
      options: [
        'It is faster',
        '`WHERE` cannot test text',
        'A `WHERE` applies to the whole query, so several different subsets need several queries',
        'It avoids grouping',
      ],
      answer: 2,
      explain: 'One pass, one row, several conditions. That is a dashboard line.',
    },
  ],
  recap: {
    points: [
      '`CASE WHEN ... THEN ... END` picks a value, and the first true branch wins.',
      'Write the narrower condition first, or a wider one above it swallows the rows.',
      'Without an `ELSE`, unmatched rows come back empty.',
      '`count(CASE WHEN ... THEN 1 END)` counts a subset without filtering the query.',
      'Adding `ELSE 0` to that breaks it, because every row then has a value.',
    ],
    homework:
      'Build one row holding the number of customers, and how many are active, trial and churned, using four counts and no `WHERE`. Then check the three add up to the first.',
  },
});
