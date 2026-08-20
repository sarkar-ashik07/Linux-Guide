import { defineSqlLesson } from '../../../authoring';
import { answerIs, hasColumns, rowCountIs, sqlPattern, succeeded } from '../../../sql-checks';

/**
 * Chaining joins, which adds no grammar at all.
 *
 * The point of the lesson is that there is nothing new: a join produces a
 * table, and the next join joins to that. Presenting it as a third construct
 * would be teaching a rule where a consequence would do.
 *
 * The worked chain is invoice to subscription to customer, because it is the
 * one the last lesson's homework set by hand and the one Chapter 6 builds on.
 */
export default defineSqlLesson({
  slug: 'more-than-two-tables',
  title: 'More than two tables',
  summary:
    'Chain joins to follow a pointer through several tables, and know which order to write them in.',
  minutes: 10,
  objectives: [
    'Join three tables in one query',
    'Follow a chain of foreign keys from one end to the other',
    'Say why the order the joins are written in matters',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'A subscription knows its customer and its plan, and neither of those knows the other. Answering "which company is on which plan" needs all three tables.',
    },
    {
      type: 'paragraph',
      text: 'Nothing new is required. You write the second join after the first.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT s.id, c.company, p.name AS plan, p.monthly_price',
        'FROM subscriptions s',
        'JOIN customers c ON c.id = s.customer_id',
        'JOIN plans p ON p.id = s.plan_id',
        'ORDER BY s.id LIMIT 4',
      ],
    },
    {
      type: 'table',
      headers: ['id', 'company', 'plan', 'monthly_price'],
      rows: [
        ['1', 'Everline Logistics', 'Pro', '49'],
        ['2', 'Westford Foods', 'Pro', '49'],
        ['3', 'Granite Motors', 'Free', '0'],
        ['4', 'Driftwood Logistics', 'Starter', '19'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Four columns from three tables, and every id has become something readable.',
    },
    { type: 'heading', text: 'Why it needs no new grammar' },
    {
      type: 'paragraph',
      text: 'A join produces a table. The second join joins to that table, which already holds the columns of both.',
    },
    {
      type: 'paragraph',
      text: 'So `p.id = s.plan_id` works in the second join even though `s` was introduced in the first. Everything named so far stays available.',
    },
    {
      type: 'paragraph',
      text: 'That is the whole of it. A fourth table is a fourth line.',
    },
    { type: 'heading', text: 'Following a chain' },
    {
      type: 'paragraph',
      text: 'Both joins above started from `subscriptions`, because both pointers live there. A chain is the other shape.',
    },
    {
      type: 'paragraph',
      text: 'An invoice points at a subscription, and a subscription points at a customer. Nothing connects an invoice to a company directly.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) AS invoices, sum(i.amount) AS billed',
        'FROM invoices i',
        'JOIN subscriptions s ON s.id = i.subscription_id',
        'JOIN customers c ON c.id = s.customer_id',
        "WHERE c.country = 'Ireland'",
      ],
    },
    { type: 'table', headers: ['invoices', 'billed'], rows: [['75', '2055']] },
    {
      type: 'paragraph',
      text: 'Money billed to one country, from a table that has never heard of countries. That is three tables earning their keep.',
    },
    {
      type: 'paragraph',
      text: 'The middle table contributes no columns to the result. It is there because it is the only road from one end to the other.',
    },
    { type: 'heading', text: 'The order they are written in' },
    {
      type: 'paragraph',
      text: 'Write the joins in the order the chain runs: invoices, then subscriptions, then customers. Each one then refers only to tables already named.',
    },
    {
      type: 'paragraph',
      text: 'You can get away with less here. This engine accepts a join whose condition names a table introduced further down, and returns the same 2,203 rows.',
    },
    {
      type: 'note',
      text: 'Most databases refuse that, saying the table does not exist yet, and they are the stricter reading of the standard. Writing the joins in chain order costs nothing and works everywhere. It also reads as the journey it is, which the reordered version does not.',
    },
    {
      type: 'paragraph',
      text: 'This is about what is readable, not what is fast. The database is free to read the tables in whatever order it judges quickest, and usually does.',
    },
    { type: 'heading', text: 'Mixing the two kinds' },
    {
      type: 'paragraph',
      text: 'A chain may hold both kinds of join, and where a `LEFT JOIN` appears everything after it inherits the effect.',
    },
    {
      type: 'paragraph',
      text: 'Every ticket with its customer and its agent, keeping the unassigned ones, means a plain join to `customers` and a `LEFT JOIN` to `agents`.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) AS rows_out',
        'FROM tickets t',
        'JOIN customers c ON c.id = t.customer_id',
        'LEFT JOIN agents a ON a.id = t.agent_id',
      ],
    },
    { type: 'table', headers: ['rows_out'], rows: [['900']] },
    {
      type: 'paragraph',
      text: 'Every ticket has a customer, so that join drops nothing. The `LEFT JOIN` keeps the 172 with no agent.',
    },
    {
      type: 'paragraph',
      text: 'Change the second one to a plain `JOIN` and the answer becomes 728. One word, 172 rows.',
    },
  ],
  commands: [
    {
      command: 'JOIN a ON ... JOIN b ON ...',
      description: 'Each join adds a table. Later joins may use anything named earlier.',
    },
  ],
  drills: [
    {
      id: 'three-tables',
      prompt:
        'From `subscriptions`, `customers` and `plans`, return `c.company` and `p.name`. Use `s`, `c` and `p`, joining customers first.',
      answer:
        'SELECT c.company, p.name FROM subscriptions s JOIN customers c ON c.id = s.customer_id JOIN plans p ON p.id = s.plan_id',
      accept: [
        sqlPattern(
          'SELECT c.company, p.name FROM subscriptions s JOIN customers c ON c.id = s.customer_id JOIN plans p ON p.id = s.plan_id',
        ),
      ],
      reject: [
        'SELECT c.company, p.name FROM subscriptions s JOIN customers c ON c.id = s.plan_id JOIN plans p ON p.id = s.customer_id',
        'SELECT c.company, p.name FROM customers c JOIN plans p ON p.id = c.id',
      ],
      explain: 'Both pointers live on `subscriptions`, so both joins hang off `s`.',
    },
    {
      id: 'follow-a-chain',
      prompt:
        'From `invoices`, `subscriptions` and `customers`, return `i.amount` and `c.company`. Use `i`, `s` and `c`.',
      answer:
        'SELECT i.amount, c.company FROM invoices i JOIN subscriptions s ON s.id = i.subscription_id JOIN customers c ON c.id = s.customer_id',
      accept: [
        sqlPattern(
          'SELECT i.amount, c.company FROM invoices i JOIN subscriptions s ON s.id = i.subscription_id JOIN customers c ON c.id = s.customer_id',
        ),
      ],
      reject: [
        'SELECT i.amount, c.company FROM invoices i JOIN customers c ON c.id = i.subscription_id',
        'SELECT i.amount, c.company FROM invoices i JOIN subscriptions s ON s.id = i.subscription_id',
      ],
      hint: 'There is no road from an invoice to a company that misses out the subscription.',
      explain: 'The middle table returns no columns and the query cannot be written without it.',
    },
    {
      id: 'chain-with-a-filter',
      prompt:
        'Same three tables: return how many invoices belong to customers in `Ireland`, named `invoices`. Use `i`, `s` and `c`.',
      answer:
        "SELECT count(*) AS invoices FROM invoices i JOIN subscriptions s ON s.id = i.subscription_id JOIN customers c ON c.id = s.customer_id WHERE c.country = 'Ireland'",
      accept: [
        sqlPattern(
          "SELECT count(*) AS invoices FROM invoices i JOIN subscriptions s ON s.id = i.subscription_id JOIN customers c ON c.id = s.customer_id WHERE c.country = 'Ireland'",
        ),
      ],
      reject: [
        "SELECT count(*) AS invoices FROM invoices i JOIN subscriptions s ON s.id = i.subscription_id WHERE s.country = 'Ireland'",
      ],
      explain:
        'The filter names a column three tables away, and the chain is what makes it reachable.',
    },
    {
      id: 'mixed-joins',
      prompt:
        'From `tickets`, `customers` and `agents`, return how many rows come back when the customer join is plain and the agent join keeps every ticket. Name it `rows_out`, using `t`, `c` and `a`.',
      answer:
        'SELECT count(*) AS rows_out FROM tickets t JOIN customers c ON c.id = t.customer_id LEFT JOIN agents a ON a.id = t.agent_id',
      accept: [
        sqlPattern(
          'SELECT count(*) AS rows_out FROM tickets t JOIN customers c ON c.id = t.customer_id LEFT JOIN agents a ON a.id = t.agent_id',
        ),
      ],
      reject: [
        'SELECT count(*) AS rows_out FROM tickets t JOIN customers c ON c.id = t.customer_id JOIN agents a ON a.id = t.agent_id',
        'SELECT count(*) AS rows_out FROM tickets t LEFT JOIN customers c ON c.id = t.customer_id LEFT JOIN agents a ON a.id = t.agent_id',
      ],
      hint: 'Every ticket has a customer, so only one of the two joins needs to keep anything.',
      explain: 'One word decides whether the answer is 900 or 728.',
    },
  ],
  lab: {
    brief:
      'Trace the money back to the company. Build the chain one table at a time, checking the row count as you go, then answer a question that needs the far end of it.',
    objectives: [
      {
        id: 'invoices-and-subs',
        text: 'Join `invoices` to `subscriptions` and return how many rows come back',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 2203),
      },
      {
        id: 'reach-the-company',
        text: 'Add `customers` and return the invoice `amount` beside the `company`',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 2203),
      },
      {
        id: 'money-by-country',
        text: 'Return each `country` with the total `amount` billed to it, named `billed`, largest first',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 21) && hasColumns(result, ['billed']),
      },
      {
        id: 'one-country',
        text: 'Return how many invoices belong to customers in `Ireland`',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 75),
      },
    ],
    solution: [
      'SELECT count(*) FROM invoices i JOIN subscriptions s ON s.id = i.subscription_id',
      'SELECT i.amount, c.company FROM invoices i JOIN subscriptions s ON s.id = i.subscription_id JOIN customers c ON c.id = s.customer_id',
      'SELECT c.country, sum(i.amount) AS billed FROM invoices i JOIN subscriptions s ON s.id = i.subscription_id JOIN customers c ON c.id = s.customer_id GROUP BY c.country ORDER BY billed DESC',
      "SELECT count(*) FROM invoices i JOIN subscriptions s ON s.id = i.subscription_id JOIN customers c ON c.id = s.customer_id WHERE c.country = 'Ireland'",
    ],
  },
  quiz: [
    {
      id: 'what-a-second-join-joins-to',
      question: 'What does a second `JOIN` attach itself to?',
      options: [
        'The first table only',
        'The result of everything joined so far',
        'The last table named',
        'It has to be written as a separate query',
      ],
      answer: 1,
      explain:
        'A join produces a table, and the next join joins to that. No new grammar is needed.',
    },
    {
      id: 'middle-table',
      question: 'A three-table chain returns no columns from the middle table. Can it be left out?',
      options: [
        'Yes, if you keep the `WHERE`',
        'Yes, the database can work it out',
        'No, it holds the only pointer connecting the two ends',
        'Only when the middle table has fewer rows',
      ],
      answer: 2,
      explain:
        'It is the road, not the destination. Without it the two ends have nothing in common.',
    },
    {
      id: 'join-order',
      question:
        'A join condition names a table introduced on a later line. It runs here. What should you expect elsewhere?',
      options: [
        'Most databases refuse it, saying the table does not exist yet',
        'Every database accepts it',
        'It returns the rows in a different order',
        'It silently drops the unmatched rows',
      ],
      answer: 0,
      explain:
        'Writing the joins in chain order costs nothing, works everywhere, and reads better.',
    },
    {
      id: 'mixed-chain',
      question:
        'A chain has a plain `JOIN` to customers and a `LEFT JOIN` to agents. What does the result hold?',
      options: [
        'Only tickets with both a customer and an agent',
        'Every ticket, with the agent columns empty where there is none',
        'Every agent, whether or not they have tickets',
        'Every combination of ticket, customer and agent',
      ],
      answer: 1,
      explain: 'Each join makes its own decision, and every ticket has a customer already.',
    },
  ],
  recap: {
    points: [
      'A second join needs no new grammar: it joins to the result of the first.',
      'Anything named earlier in the query stays available to every later join.',
      'A chain may pass through a table that contributes no columns at all.',
      'Write joins in chain order. This engine is lenient about it; most are not.',
      'Plain and `LEFT` joins can be mixed, and each decides for itself what to keep.',
    ],
    homework:
      'Write the query for total billed per plan name, which needs invoices, subscriptions and plans. Then predict what changes if the join to plans becomes a `LEFT JOIN`, and check whether you were right.',
  },
});
