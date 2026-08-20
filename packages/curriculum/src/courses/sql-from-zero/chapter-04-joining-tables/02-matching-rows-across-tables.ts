import { defineSqlLesson } from '../../../authoring';
import { hasColumns, rowCountIs, sqlPattern, succeeded } from '../../../sql-checks';

/**
 * `JOIN`, taught as following a pointer rather than as new grammar.
 *
 * Lesson 1 had the learner read `plan_id = 3` and then look up plan 3 by hand.
 * This is the same two steps written as one query, and saying so is what stops
 * `ON` looking arbitrary.
 *
 * Table aliases arrive here rather than later because `tickets.customer_id`
 * against `t.customer_id` is the difference between a readable three-table join
 * in lesson 4 and a wall of text. They are introduced as shorthand, which is
 * all they are.
 */
export default defineSqlLesson({
  slug: 'matching-rows-across-tables',
  title: 'Matching rows across tables',
  summary:
    'Use JOIN to follow a foreign key, name a column when two tables share it, and shorten table names with an alias.',
  minutes: 11,
  objectives: [
    'Return columns from two tables in one result',
    'Say which column belongs to which table',
    'Group and filter a joined result',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'A ticket stores `agent_id`, and a number is not a name. Reading who is handling a ticket took two queries in the last lesson.',
    },
    { type: 'paragraph', text: '`JOIN` does both steps at once.' },
    {
      type: 'terminal',
      lines: [
        'SELECT tickets.subject, agents.name',
        'FROM tickets JOIN agents ON agents.id = tickets.agent_id',
        'ORDER BY tickets.id LIMIT 4',
      ],
    },
    {
      type: 'table',
      headers: ['subject', 'name'],
      rows: [
        ['Account locked after failed logins', 'Ada Fenwick'],
        ['Export to CSV times out on large reports', 'Marcus Oyelaran'],
        ['Need a copy of last year invoices', 'Hannah Beaumont'],
        ['Account locked after failed logins', 'Rosa Villanueva'],
      ],
    },
    {
      type: 'paragraph',
      text: 'One result, two tables. The subject came from `tickets` and the name came from `agents`.',
    },
    { type: 'heading', text: 'Reading the two halves' },
    {
      type: 'paragraph',
      text: '`JOIN agents` names the second table. `ON agents.id = tickets.agent_id` says which rows belong together.',
    },
    {
      type: 'paragraph',
      text: 'That condition is the foreign key from lesson 1, written down. The pointer was always there; `ON` is you telling the database to follow it.',
    },
    {
      type: 'paragraph',
      text: 'For every ticket, the database finds the agent whose `id` matches, and puts the two rows side by side.',
    },
    { type: 'heading', text: 'Naming the table a column came from' },
    {
      type: 'paragraph',
      text: 'Both tables have a column called `name`. Writing `name` on its own would be a question with two answers.',
    },
    {
      type: 'paragraph',
      text: 'The `table.column` form removes the doubt, and it is worth writing even where only one table has the column. A reader should not have to check.',
    },
    { type: 'heading', text: 'A shorter name for a table' },
    {
      type: 'paragraph',
      text: 'Writing `tickets.` in front of six columns is tiring. A table can be given a short name where it is introduced.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT t.subject, a.name AS agent',
        'FROM tickets t JOIN agents a ON a.id = t.agent_id',
        'ORDER BY t.id LIMIT 4',
      ],
    },
    {
      type: 'table',
      headers: ['subject', 'agent'],
      rows: [
        ['Account locked after failed logins', 'Ada Fenwick'],
        ['Export to CSV times out on large reports', 'Marcus Oyelaran'],
        ['Need a copy of last year invoices', 'Hannah Beaumont'],
        ['Account locked after failed logins', 'Rosa Villanueva'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Same result. `tickets t` means "call it `t` from here on", and it is the same idea as `AS` on a column.',
    },
    {
      type: 'note',
      text: 'A table alias applies to the whole query, including the `ON` and the `WHERE`, because they are all reading the same tables. It does not need the word `AS`, and most people leave it out.',
    },
    { type: 'heading', text: 'Everything else still works' },
    {
      type: 'paragraph',
      text: 'A joined result is a table like any other, so Chapter 3 applies to it unchanged.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT a.team, count(*) AS tickets',
        'FROM tickets t JOIN agents a ON a.id = t.agent_id',
        'GROUP BY a.team ORDER BY tickets DESC',
      ],
    },
    {
      type: 'table',
      headers: ['team', 'tickets'],
      rows: [
        ['Technical', '267'],
        ['Billing', '186'],
        ['Onboarding', '179'],
        ['Escalations', '96'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Tickets per team, and no table holds that. `tickets` has no team and `agents` has no tickets. The answer only exists once they are joined.',
    },
    {
      type: 'paragraph',
      text: 'This is the point of the chapter. The interesting questions are almost always about two tables at once.',
    },
    { type: 'heading', text: 'One number to keep' },
    {
      type: 'paragraph',
      text: 'Those four counts add up to 728, not 900. There are 900 tickets.',
    },
    {
      type: 'terminal',
      lines: ['SELECT count(*) AS matched FROM tickets t JOIN agents a ON a.id = t.agent_id'],
    },
    { type: 'table', headers: ['matched'], rows: [['728']] },
    {
      type: 'paragraph',
      text: 'A plain `JOIN` keeps only the rows that found a match. The 172 tickets with no agent are gone, and nothing said so.',
    },
    {
      type: 'paragraph',
      text: 'That is correct behaviour and it is the next lesson.',
    },
  ],
  commands: [
    {
      command: 'JOIN other ON condition',
      description: 'Puts matching rows from two tables side by side. Drops the rows with no match.',
    },
    { command: 'table.column', description: 'Says which table a column came from.' },
    {
      command: 'FROM tickets t',
      description: 'Gives a table a short name for the rest of the query.',
    },
  ],
  drills: [
    {
      id: 'join-ticket-agent',
      prompt:
        'From `tickets` and `agents`, return `t.subject` and `a.name`, joining on the agent. Use `t` and `a` as the table names.',
      answer: 'SELECT t.subject, a.name FROM tickets t JOIN agents a ON a.id = t.agent_id',
      accept: [
        sqlPattern('SELECT t.subject, a.name FROM tickets t JOIN agents a ON a.id = t.agent_id'),
        sqlPattern('SELECT t.subject, a.name FROM tickets t JOIN agents a ON t.agent_id = a.id'),
      ],
      reject: [
        'SELECT t.subject, a.name FROM tickets t JOIN agents a ON a.id = t.id',
        'SELECT subject, name FROM tickets, agents',
      ],
      hint: 'The condition matches the pointer to the key it points at.',
      explain: 'Either side of the equals sign may come first. The pairing is what matters.',
    },
    {
      id: 'join-sub-plan',
      prompt:
        'From `subscriptions` and `plans`, return `s.id` and `p.name`, joining on the plan. Use `s` and `p`.',
      answer: 'SELECT s.id, p.name FROM subscriptions s JOIN plans p ON p.id = s.plan_id',
      accept: [
        sqlPattern('SELECT s.id, p.name FROM subscriptions s JOIN plans p ON p.id = s.plan_id'),
        sqlPattern('SELECT s.id, p.name FROM subscriptions s JOIN plans p ON s.plan_id = p.id'),
      ],
      reject: [
        'SELECT s.id, p.name FROM subscriptions s JOIN plans p ON p.id = s.id',
        'SELECT id, name FROM subscriptions JOIN plans',
      ],
      explain: '`plan_id` points at `plans.id`, so that is the pair.',
    },
    {
      id: 'join-and-filter',
      prompt:
        'From `tickets` and `agents`, return `t.subject` for the tickets handled by the `Billing` team. Use `t` and `a`.',
      answer:
        "SELECT t.subject FROM tickets t JOIN agents a ON a.id = t.agent_id WHERE a.team = 'Billing'",
      accept: [
        sqlPattern(
          "SELECT t.subject FROM tickets t JOIN agents a ON a.id = t.agent_id WHERE a.team = 'Billing'",
        ),
      ],
      reject: [
        "SELECT t.subject FROM tickets t JOIN agents a ON a.id = t.agent_id WHERE t.team = 'Billing'",
        "SELECT t.subject FROM tickets t WHERE a.team = 'Billing'",
      ],
      hint: 'The team lives on the agent, not on the ticket.',
      explain:
        '`WHERE` can filter on either table once they are joined, and it runs after the match.',
    },
    {
      id: 'join-and-group',
      prompt:
        'From `subscriptions` and `plans`, return each `p.name` with how many subscriptions it has, named `subs`. Use `s` and `p`.',
      answer:
        'SELECT p.name, count(*) AS subs FROM subscriptions s JOIN plans p ON p.id = s.plan_id GROUP BY p.name',
      accept: [
        sqlPattern(
          'SELECT p.name, count(*) AS subs FROM subscriptions s JOIN plans p ON p.id = s.plan_id GROUP BY p.name',
        ),
      ],
      reject: [
        'SELECT p.name, count(*) AS subs FROM subscriptions s JOIN plans p ON p.id = s.plan_id',
        'SELECT p.name, count(*) AS subs FROM subscriptions s JOIN plans p ON p.id = s.plan_id GROUP BY s.plan_id',
      ],
      explain:
        'A joined result groups exactly like any other. Group by the column you want labelled.',
    },
  ],
  lab: {
    brief:
      'Turn the ids into names. Join two tables, then use Chapter 3 on the result to answer a question that neither table could answer alone.',
    objectives: [
      {
        id: 'names-not-ids',
        text: 'Return `subject` and the agent `name` for every ticket that has an agent',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 728),
      },
      {
        id: 'one-team-only',
        text: 'Narrow it to the tickets handled by the `Technical` team',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 267),
      },
      {
        id: 'per-team-counts',
        text: 'Return each `team` with how many tickets it handled, named `tickets`, busiest first',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 4) && hasColumns(result, ['tickets']),
      },
      {
        id: 'plans-by-name',
        text: 'Switch tables: return each plan `name` with how many subscriptions it has, named `subs`',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 4) && hasColumns(result, ['subs']),
      },
    ],
    solution: [
      'SELECT t.subject, a.name FROM tickets t JOIN agents a ON a.id = t.agent_id',
      "SELECT t.subject, a.name FROM tickets t JOIN agents a ON a.id = t.agent_id WHERE a.team = 'Technical'",
      'SELECT a.team, count(*) AS tickets FROM tickets t JOIN agents a ON a.id = t.agent_id GROUP BY a.team ORDER BY tickets DESC',
      'SELECT p.name, count(*) AS subs FROM subscriptions s JOIN plans p ON p.id = s.plan_id GROUP BY p.name',
    ],
  },
  quiz: [
    {
      id: 'what-on-does',
      question: 'What does the `ON` clause say?',
      options: [
        'Which columns to return',
        'How to sort the result',
        'Which table to read first',
        'Which rows from the two tables belong together',
      ],
      answer: 3,
      explain: 'It is the foreign key written down, and following it is the whole of the join.',
    },
    {
      id: 'why-qualify',
      question: 'Both tables have a column called `name`. What happens if you write `name` alone?',
      options: [
        'The first table wins',
        'Both are returned',
        'The query is ambiguous and is refused',
        'The shorter name wins',
      ],
      answer: 2,
      explain: 'There are two answers, so `table.column` is how you say which one you meant.',
    },
    {
      id: 'alias-scope',
      question: 'You write `FROM tickets t`. Where can you use `t`?',
      options: [
        'Only in the `SELECT`',
        'Only in the `ON`',
        'Anywhere in the query, including `WHERE` and `GROUP BY`',
        'Only if you also write `AS`',
      ],
      answer: 2,
      explain: 'It is a shorter name for the table, and the whole query is reading that table.',
    },
    {
      id: 'plain-join-drops',
      question: '900 tickets, and a plain `JOIN` to `agents` returns 728 rows. What happened?',
      options: [
        'The join found no agent for 172 tickets, and dropped them',
        '172 tickets were deleted',
        'The agents table only has 728 rows',
        '172 rows were duplicates',
      ],
      answer: 0,
      explain: 'A plain join keeps only the rows that matched, and it does not warn you.',
    },
  ],
  recap: {
    points: [
      '`JOIN ... ON ...` follows a foreign key and puts two rows side by side.',
      'The `ON` condition matches the pointer to the key it points at.',
      '`table.column` says which table a column came from. Write it even when it is not required.',
      '`FROM tickets t` gives a table a short name for the whole query.',
      'A plain `JOIN` silently drops any row that found no match.',
    ],
    homework:
      'Join `invoices` to `subscriptions` and return the invoice `amount` beside the `plan_id`. Then count the rows and compare that with `SELECT count(*) FROM invoices`, and say what any difference would mean.',
  },
});
