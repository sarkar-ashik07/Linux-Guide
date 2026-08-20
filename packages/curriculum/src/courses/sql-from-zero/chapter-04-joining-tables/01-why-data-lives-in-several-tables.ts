import { defineSqlLesson } from '../../../authoring';
import { answerIs, rowCountIs, sqlPattern, succeeded } from '../../../sql-checks';

/**
 * Keys, before any join.
 *
 * A learner who meets `JOIN` without this learns a spell. The `ON` clause is
 * arbitrary until you know that `subscriptions.customer_id` was always a
 * reference to `customers.id`, at which point the join is just following it.
 *
 * The argument is made by showing what one big table would cost, because
 * "normalisation" as a word teaches nothing. Three copies of a company name is
 * three chances to disagree, and that is a thing a learner can picture.
 *
 * No `JOIN` is used here, deliberately. Everything on this page is Chapters 1
 * to 3, so the whole lesson is readable with what they already have.
 */
export default defineSqlLesson({
  slug: 'why-data-lives-in-several-tables',
  title: 'Why data lives in several tables',
  summary:
    'Learn what a key is, how one table points at another, and why splitting the data up is the safer arrangement.',
  minutes: 9,
  objectives: [
    'Say what a primary key and a foreign key are',
    'Read which table a column points at',
    'Explain what one big table would cost',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'You have queried eight tables one at a time. This chapter is about using two at once, and it starts with why there are eight.',
    },
    { type: 'heading', text: 'The one big table' },
    {
      type: 'paragraph',
      text: 'Imagine every fact about a subscription in a single row: the company, its country, the plan name, the price, the dates.',
    },
    {
      type: 'paragraph',
      text: 'A customer with two subscriptions now has their company name stored twice. One with ten has it stored ten times.',
    },
    {
      type: 'paragraph',
      text: 'The day that company is renamed, every copy has to change together. Miss one and the database now holds two answers to the same question.',
    },
    {
      type: 'paragraph',
      text: 'That is the whole argument. Storing a fact once means it can never disagree with itself.',
    },
    { type: 'heading', text: 'A primary key' },
    {
      type: 'paragraph',
      text: 'Every table here has an `id`, and no two rows share one. That column is the primary key: the way to name exactly one row.',
    },
    { type: 'terminal', lines: ['SELECT id, name, monthly_price FROM plans ORDER BY id'] },
    {
      type: 'table',
      headers: ['id', 'name', 'monthly_price'],
      rows: [
        ['1', 'Free', '0'],
        ['2', 'Starter', '19'],
        ['3', 'Pro', '49'],
        ['4', 'Enterprise', '199'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Four plans, four ids. Nothing else in the database needs to store the words "Enterprise" or the number 199.',
    },
    { type: 'heading', text: 'A foreign key' },
    {
      type: 'paragraph',
      text: "A column holding another table's id is a foreign key. `subscriptions` has two of them.",
    },
    {
      type: 'terminal',
      lines: ['SELECT id, customer_id, plan_id FROM subscriptions ORDER BY id LIMIT 4'],
    },
    {
      type: 'table',
      headers: ['id', 'customer_id', 'plan_id'],
      rows: [
        ['1', '1', '3'],
        ['2', '2', '3'],
        ['3', '4', '1'],
        ['4', '3', '2'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Subscription 1 belongs to customer 1 and sits on plan 3. Plan 3 is Pro, which the table above already told you.',
    },
    {
      type: 'paragraph',
      text: 'Read the third row: subscription 3 belongs to customer 4, not customer 3. The two columns are unrelated numbers.',
    },
    {
      type: 'paragraph',
      text: 'That is a fact assembled from two tables, and you just did it by eye. A join is the database doing the same thing.',
    },
    {
      type: 'note',
      text: 'The naming is a convention, not a rule the database enforces for you. A column called `customer_id` points at `customers.id` because somebody chose that name. The Tables panel beside this page marks each one, so you never have to guess.',
    },
    { type: 'heading', text: 'Reading the shape' },
    {
      type: 'paragraph',
      text: 'Four of the eight tables point somewhere. Learning these four is most of what makes the rest of the chapter obvious.',
    },
    {
      type: 'table',
      headers: ['Table', 'Points at'],
      rows: [
        ['`subscriptions`', '`customers` and `plans`'],
        ['`invoices`', '`subscriptions`'],
        ['`tickets`', '`customers` and `agents`'],
        ['`ticket_messages`', '`tickets`'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Follow the chain and an invoice can be traced to a company: invoice, subscription, customer. The next lessons do exactly that.',
    },
    { type: 'heading', text: 'One key that is allowed to be empty' },
    {
      type: 'paragraph',
      text: '`tickets.agent_id` points at `agents`, and Chapter 3 showed that 172 tickets have nothing in it.',
    },
    {
      type: 'paragraph',
      text: 'A foreign key that is empty means "this points at nobody". An unassigned ticket is a real thing, so the column allows it.',
    },
    {
      type: 'paragraph',
      text: 'Hold on to that. Lesson 3 is entirely about what a join does with those rows.',
    },
  ],
  commands: [
    {
      command: 'Primary key',
      description: 'The column that names exactly one row. Here, always `id`.',
    },
    {
      command: 'Foreign key',
      description: "A column holding another table's id, such as `plan_id`.",
    },
  ],
  drills: [
    {
      id: 'read-a-foreign-key',
      prompt:
        'From `subscriptions`, return `id`, `customer_id` and `plan_id` for the subscription whose `id` is 1.',
      answer: 'SELECT id, customer_id, plan_id FROM subscriptions WHERE id = 1',
      accept: [sqlPattern('SELECT id, customer_id, plan_id FROM subscriptions WHERE id = 1')],
      reject: [
        'SELECT * FROM subscriptions WHERE id = 1',
        'SELECT id, customer_id, plan_id FROM subscriptions WHERE customer_id = 1',
      ],
      explain: 'Two of those three columns are pointers. The third names this row.',
    },
    {
      id: 'follow-by-hand',
      prompt: 'From `plans`, return the `name` of the plan whose `id` is 3.',
      answer: 'SELECT name FROM plans WHERE id = 3',
      accept: [sqlPattern('SELECT name FROM plans WHERE id = 3')],
      reject: ['SELECT name FROM plans WHERE plan_id = 3', 'SELECT name FROM plans'],
      explain:
        'You have just followed a foreign key by hand. A join does this without the second query.',
    },
    {
      id: 'count-the-pointers',
      prompt:
        'From `tickets`, return how many rows point at an agent, named `assigned`. Count the column that holds the pointer.',
      answer: 'SELECT count(agent_id) AS assigned FROM tickets',
      accept: [sqlPattern('SELECT count(agent_id) AS assigned FROM tickets')],
      reject: [
        'SELECT count(*) AS assigned FROM tickets',
        'SELECT count(DISTINCT agent_id) AS assigned FROM tickets',
      ],
      hint: 'A pointer that is empty is not pointing at anybody.',
      explain: 'Counting the column skips the empty pointers, and there are 172 of them.',
    },
  ],
  lab: {
    brief:
      'Follow a pointer by hand, twice, the way a join will do it for you in the next lesson. Then find out how many customers no subscription points at.',
    objectives: [
      {
        id: 'find-the-subscription',
        text: 'Return the `customer_id` and `plan_id` of the subscription whose `id` is 4',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 1) &&
          result.columns.length === 2 &&
          JSON.stringify(result.rows[0]) === JSON.stringify([3, 2]),
      },
      {
        id: 'follow-to-the-plan',
        text: 'Using the `plan_id` you just found, return that plan `name` from `plans`',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 1) && answerIs(result, 'Starter'),
      },
      {
        id: 'how-many-are-pointed-at',
        text: 'Return how many different customers a subscription points at, named `customers`',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 362),
      },
    ],
    solution: [
      'SELECT customer_id, plan_id FROM subscriptions WHERE id = 4',
      'SELECT name FROM plans WHERE id = 2',
      'SELECT count(DISTINCT customer_id) AS customers FROM subscriptions',
    ],
  },
  quiz: [
    {
      id: 'what-is-a-primary-key',
      question: 'What does a primary key do?',
      options: [
        'Sorts the table',
        'Stores the most important column',
        'Points at another table',
        'Names exactly one row, and no two rows share one',
      ],
      answer: 3,
      explain: 'That is what makes it possible for another table to refer to a row at all.',
    },
    {
      id: 'why-not-one-table',
      question: 'What is the main cost of storing everything in one big table?',
      options: [
        'The same fact is stored many times, so the copies can disagree',
        'Queries would be slower to type',
        'A table cannot have more than ten columns',
        'Sorting stops working',
      ],
      answer: 0,
      explain: 'Storing a fact once is the only way to guarantee it cannot contradict itself.',
    },
    {
      id: 'which-way-does-it-point',
      question: '`invoices.subscription_id` points at what?',
      options: [
        '`subscriptions.id`',
        '`invoices.id`',
        '`customers.subscription_id`',
        'Nothing, it is just a number',
      ],
      answer: 0,
      explain: 'A foreign key holds the primary key of the table it names.',
    },
    {
      id: 'empty-foreign-key',
      question: 'What does an empty `agent_id` on a ticket mean?',
      options: [
        'The agent was deleted',
        'The ticket is closed',
        'The ticket points at nobody, because no agent is assigned',
        'The row is invalid and should be removed',
      ],
      answer: 2,
      explain: 'Unassigned is a real state, so the column is allowed to be empty.',
    },
  ],
  recap: {
    points: [
      'A primary key names exactly one row. Every table here uses `id`.',
      "A foreign key holds another table's id, such as `plan_id` or `customer_id`.",
      'Splitting the data up means a fact is stored once and cannot disagree with itself.',
      'Following a foreign key by hand takes two queries. A join does it in one.',
      'A foreign key may be empty, which means it points at nobody.',
    ],
    homework:
      'Pick any invoice and find the company it belongs to, using three queries and no joins: invoice to subscription, subscription to customer, customer to company. Count how many round trips that took.',
  },
});
