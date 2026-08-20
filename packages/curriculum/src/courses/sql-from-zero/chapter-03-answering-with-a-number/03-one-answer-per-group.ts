import { defineSqlLesson } from '../../../authoring';
import {
  columnsAre,
  hasRows,
  isSortedBy,
  rowCountIs,
  sqlPattern,
  succeeded,
} from '../../../sql-checks';

/**
 * `GROUP BY`, and the first query that produces a table worth showing somebody.
 *
 * The split group is taught here rather than left for the lab to spring. The
 * dataset holds countries with trailing spaces, so `GROUP BY country` returns
 * three rows labelled Germany, and a learner who meets that alone concludes the
 * database is broken. It is not: they are three different values, and the whole
 * point of grouping is that it compares values exactly.
 *
 * Demonstrating it needs no Chapter 5 text functions. `WHERE country =
 * 'Germany'` finds 50 and the grouped query totals 53 across three rows, which
 * is the entire argument using only what Chapter 2 taught.
 */
export default defineSqlLesson({
  slug: 'one-answer-per-group',
  title: 'One answer per group',
  summary:
    'Use GROUP BY to get one row of answers per category, sort by the result, and recognise a group that has split in two.',
  minutes: 11,
  objectives: [
    'Return one aggregate row per category instead of one for the whole table',
    'Sort a grouped result by the number it produced',
    'Recognise when a group has split because the values differ invisibly',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Every aggregate so far folded the whole table into one row. The more useful question is one row per category.',
    },
    {
      type: 'paragraph',
      text: 'You could ask four times, once per priority, and write the answers down. `GROUP BY` asks once.',
    },
    {
      type: 'terminal',
      lines: ['SELECT priority, count(*) AS tickets FROM tickets GROUP BY priority'],
    },
    {
      type: 'table',
      headers: ['priority', 'tickets'],
      rows: [
        ['high', '202'],
        ['low', '211'],
        ['normal', '405'],
        ['urgent', '82'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Four groups, four rows. `GROUP BY priority` gathers the rows that share a priority, and the count runs once inside each pile.',
    },
    {
      type: 'paragraph',
      text: 'The counts add up to 900, because every ticket landed in exactly one pile.',
    },
    { type: 'heading', text: 'The shape of the query' },
    {
      type: 'paragraph',
      text: 'The `SELECT` holds two kinds of thing: the column you grouped by, and the aggregate.',
    },
    {
      type: 'paragraph',
      text: 'That pairing is the rule. The grouped column identifies the pile, and the aggregate describes it.',
    },
    {
      type: 'terminal',
      lines: ['SELECT status, count(*) AS customers FROM customers GROUP BY status'],
    },
    {
      type: 'table',
      headers: ['status', 'customers'],
      rows: [
        ['active', '274'],
        ['churned', '121'],
        ['trial', '5'],
      ],
    },
    {
      type: 'note',
      text: 'Some databases refuse a query that selects a column you did not group by. This one allows it and picks a value from an arbitrary row in the pile. That is a wrong answer that looks like a right one. Select the grouped column and aggregates, and nothing else.',
    },
    { type: 'heading', text: 'More than one aggregate per group' },
    {
      type: 'paragraph',
      text: 'Both counts from the last lesson work here, and now they answer per priority.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT priority, count(*) AS tickets, count(resolved_at) AS resolved',
        'FROM tickets GROUP BY priority',
      ],
    },
    {
      type: 'table',
      headers: ['priority', 'tickets', 'resolved'],
      rows: [
        ['high', '202', '169'],
        ['low', '211', '177'],
        ['normal', '405', '347'],
        ['urgent', '82', '72'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Ten urgent tickets are still open. That number took one query and it is the one a support manager wants.',
    },
    { type: 'heading', text: 'Sorting by the answer' },
    {
      type: 'paragraph',
      text: 'A grouped result comes back in an order you did not choose. `ORDER BY` still applies, and it can sort by the aggregate.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT priority, count(*) AS tickets FROM tickets',
        'GROUP BY priority ORDER BY tickets DESC',
      ],
    },
    {
      type: 'table',
      headers: ['priority', 'tickets'],
      rows: [
        ['normal', '405'],
        ['low', '211'],
        ['high', '202'],
        ['urgent', '82'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The name you gave the count with `AS` is usable in `ORDER BY`. That is worth noticing, and the next lesson but one explains why.',
    },
    { type: 'heading', text: 'When a group splits in two' },
    {
      type: 'paragraph',
      text: 'Grouping compares values exactly. Two values that look identical on screen and differ by one character are two groups.',
    },
    { type: 'paragraph', text: 'Count the German customers the way Chapter 2 would:' },
    {
      type: 'terminal',
      lines: ["SELECT count(*) AS germany FROM customers WHERE country = 'Germany'"],
    },
    { type: 'table', headers: ['germany'], rows: [['50']] },
    { type: 'paragraph', text: 'Now group instead of filtering:' },
    {
      type: 'terminal',
      lines: [
        'SELECT country, count(*) AS customers FROM customers',
        "WHERE country LIKE 'Germany%' GROUP BY country",
      ],
    },
    {
      type: 'table',
      headers: ['country', 'customers'],
      rows: [
        ['Germany', '50'],
        ['Germany', '1'],
        ['Germany', '2'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Three rows, one label. There are 53 German customers, and the equals test found 50 of them.',
    },
    {
      type: 'paragraph',
      text: 'The three values are not the same. Two of them have spaces on the end, which the screen cannot show you and the database will not ignore.',
    },
    {
      type: 'paragraph',
      text: 'This is what dirty data looks like from the inside, and grouping is usually how you find out it is there.',
    },
    {
      type: 'note',
      text: 'The whole `customers` table groups into 23 countries, and there are 16 real ones. Cleaning the values up needs a text function, and Chapter 5 has it. Spotting the problem needs only what you have now: a row count that does not match a group count.',
    },
    {
      type: 'paragraph',
      text: 'Before trusting a grouped report, check that the number of groups is the number you expected.',
    },
  ],
  commands: [
    {
      command: 'GROUP BY column',
      description: 'Gathers rows sharing a value, and runs each aggregate once per pile.',
    },
    {
      command: 'ORDER BY alias',
      description: 'Sorts a grouped result, including by the name you gave an aggregate.',
    },
  ],
  drills: [
    {
      id: 'group-by-status',
      prompt:
        'From `customers`, return each `status` with how many customers have it, named `customers`.',
      answer: 'SELECT status, count(*) AS customers FROM customers GROUP BY status',
      accept: [sqlPattern('SELECT status, count(*) AS customers FROM customers GROUP BY status')],
      reject: [
        'SELECT status, count(*) AS customers FROM customers',
        'SELECT count(*) AS customers FROM customers GROUP BY status',
        'SELECT DISTINCT status, count(*) AS customers FROM customers',
      ],
      hint: 'The grouped column goes in the `SELECT` as well as after `GROUP BY`.',
      explain:
        'Without the `GROUP BY` the count folds the whole table and the status is arbitrary.',
    },
    {
      id: 'group-by-team',
      prompt: 'From `agents`, return each `team` with how many agents are on it, named `agents`.',
      answer: 'SELECT team, count(*) AS agents FROM agents GROUP BY team',
      accept: [sqlPattern('SELECT team, count(*) AS agents FROM agents GROUP BY team')],
      reject: [
        'SELECT team, count(agents) AS agents FROM agents GROUP BY team',
        'SELECT team, count(*) AS agents FROM agents GROUP BY agents',
      ],
      explain: 'You group by the column that names the pile, not by the count.',
    },
    {
      id: 'group-and-sort',
      prompt:
        'From `tickets`, return each `priority` with how many tickets it has, named `tickets`, busiest first.',
      answer:
        'SELECT priority, count(*) AS tickets FROM tickets GROUP BY priority ORDER BY tickets DESC',
      accept: [
        sqlPattern(
          'SELECT priority, count(*) AS tickets FROM tickets GROUP BY priority ORDER BY tickets DESC',
        ),
      ],
      reject: [
        'SELECT priority, count(*) AS tickets FROM tickets ORDER BY tickets DESC GROUP BY priority',
        'SELECT priority, count(*) AS tickets FROM tickets GROUP BY priority ORDER BY tickets',
      ],
      hint: '`ORDER BY` comes after `GROUP BY`, and busiest first means descending.',
      explain:
        'The name given by `AS` can be used to sort by, which saves writing the count twice.',
    },
    {
      id: 'group-two-aggregates',
      prompt:
        'From `subscriptions`, return each `plan_id` with how many subscriptions it has and how many were cancelled, named `subs` and `cancelled`.',
      answer:
        'SELECT plan_id, count(*) AS subs, count(cancelled_at) AS cancelled FROM subscriptions GROUP BY plan_id',
      accept: [
        sqlPattern(
          'SELECT plan_id, count(*) AS subs, count(cancelled_at) AS cancelled FROM subscriptions GROUP BY plan_id',
        ),
      ],
      reject: [
        'SELECT plan_id, count(*) AS subs, count(*) AS cancelled FROM subscriptions GROUP BY plan_id',
        'SELECT plan_id, count(*) AS subs, count(cancelled_at) AS cancelled FROM subscriptions',
      ],
      explain:
        'Two aggregates, one pass, one row per plan. The star counts rows and the column counts the filled boxes.',
    },
  ],
  lab: {
    brief:
      'Build the ticket report a support manager would actually read, then use grouping to find out something about the customer table that filtering would have hidden from you.',
    objectives: [
      {
        id: 'tickets-per-priority',
        text: 'Return each `priority` with how many tickets it has',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 4),
      },
      {
        id: 'open-per-priority',
        text: 'Add a second count showing how many of each priority are resolved, and name both columns `tickets` and `resolved`',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 4) &&
          columnsAre(result, ['priority', 'tickets', 'resolved']) &&
          hasRows(result, [
            { priority: 'urgent', tickets: 82, resolved: 72 },
            { priority: 'normal', tickets: 405, resolved: 347 },
          ]),
      },
      {
        id: 'busiest-first',
        text: 'Sort that report so the busiest priority is at the top',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 4) && isSortedBy(result, 'tickets', 'desc'),
      },
      {
        id: 'find-the-split',
        text: 'Group `customers` by `country` and confirm that more groups come back than there are countries',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 23),
      },
    ],
    solution: [
      'SELECT priority, count(*) AS tickets FROM tickets GROUP BY priority',
      'SELECT priority, count(*) AS tickets, count(resolved_at) AS resolved FROM tickets GROUP BY priority',
      'SELECT priority, count(*) AS tickets, count(resolved_at) AS resolved FROM tickets GROUP BY priority ORDER BY tickets DESC',
      'SELECT country, count(*) AS customers FROM customers GROUP BY country',
    ],
  },
  quiz: [
    {
      id: 'rows-returned',
      question:
        'A table holds 900 rows and its `priority` column holds four different values. How many rows does grouping by it return?',
      options: ['900', '4', '1', 'One per value per row'],
      answer: 1,
      explain: 'One row per group, and the number of groups is the number of different values.',
    },
    {
      id: 'what-goes-in-select',
      question: 'What belongs in the `SELECT` of a grouped query?',
      options: [
        'Any column in the table',
        'Only the aggregates',
        'The column you grouped by, and aggregates',
        'Every column, so nothing is lost',
      ],
      answer: 2,
      explain:
        'Anything else has no single value for the pile, and an engine that allows it picks one at random.',
    },
    {
      id: 'group-splits',
      question:
        'Grouping by `country` returns two rows both reading `Germany`. What is the most likely cause?',
      options: [
        'The two values differ by something invisible, such as a trailing space',
        'The database is corrupt',
        'Grouping is case sensitive and one is capitalised differently',
        'One row is a duplicate that needs `DISTINCT`',
      ],
      answer: 0,
      explain:
        'Grouping compares values exactly, so two values that print the same but differ are two groups.',
    },
    {
      id: 'order-by-aggregate',
      question: 'How do you put the largest group at the top?',
      options: [
        '`GROUP BY count(*) DESC`',
        'Grouped results are always sorted largest first',
        'It cannot be sorted after grouping',
        '`ORDER BY` the name you gave the count, descending',
      ],
      answer: 3,
      explain: 'Sorting is a separate step, and it can sort by an aggregate as easily as a column.',
    },
  ],
  recap: {
    points: [
      '`GROUP BY` gathers rows that share a value and runs each aggregate once per pile.',
      'One row comes back per group, so the row count tells you how many groups there were.',
      'The `SELECT` should hold the grouped column and aggregates, and nothing else.',
      '`ORDER BY` can sort by the name you gave an aggregate with `AS`.',
      'Two groups with the same label mean two values that differ invisibly.',
    ],
    homework:
      'Group `invoices` by `subscription_id` and sort by the count, descending, to find the subscription with the most invoices. Then group `customers` by `country` and count the rows that come back, and compare that with the number of countries you can name.',
  },
});
