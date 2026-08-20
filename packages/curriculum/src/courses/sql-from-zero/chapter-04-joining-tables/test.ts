import type { SqlChapterTestInput } from '../../../authoring';
import {
  answerIs,
  columnsAre,
  hasColumns,
  isSortedBy,
  rowCountIs,
  rowsAre,
  sqlPattern,
  succeeded,
  usesKeyword,
} from '../../../sql-checks';

/**
 * The gate at the end of Chapter 4.
 *
 * Two items carry the chapter, and both are about a query that succeeds while
 * being wrong: the join that multiplies, and the plain join that quietly drops
 * the rows a report was supposed to be about. Everything else in the chapter is
 * recoverable from an error message.
 *
 * Nothing is asked in the words a lesson used. The multiplying join is set on
 * orders and warehouses rather than on tickets, so recognising it means holding
 * the rule rather than remembering that 985 was too big.
 *
 * The terminal stage chains `ticket_messages` through `tickets` to `customers`,
 * which no lesson lab in this chapter touched.
 */
const test: SqlChapterTestInput = {
  items: [
    {
      kind: 'quiz',
      id: 'test4-what-on-is',
      question: 'What is the `ON` condition of a join, in terms of the tables?',
      options: [
        'The foreign key written down, saying which rows belong together',
        'A filter applied after the rows are matched',
        'The list of columns to return',
        'The order to read the tables in',
      ],
      answer: 0,
      explain: 'The pointer already existed. `ON` tells the database to follow it.',
    },
    {
      kind: 'command',
      id: 'test4-inner-join',
      prompt:
        'From `ticket_messages` and `tickets`, return `m.body` and `t.priority`, joining on the ticket. Use `m` and `t`.',
      answer:
        'SELECT m.body, t.priority FROM ticket_messages m JOIN tickets t ON t.id = m.ticket_id',
      accept: [
        sqlPattern(
          'SELECT m.body, t.priority FROM ticket_messages m JOIN tickets t ON t.id = m.ticket_id',
        ),
        sqlPattern(
          'SELECT m.body, t.priority FROM ticket_messages m JOIN tickets t ON m.ticket_id = t.id',
        ),
      ],
      reject: [
        'SELECT m.body, t.priority FROM ticket_messages m JOIN tickets t ON t.id = m.id',
        'SELECT body, priority FROM ticket_messages, tickets',
      ],
      explain: '`ticket_id` points at `tickets.id`, and that pairing is the whole join.',
    },
    {
      kind: 'quiz',
      id: 'test4-multiplying-join',
      question:
        'A table of 5,000 orders is joined to a warehouses table on the region. The result has 8,200 rows. What has most likely happened?',
      options: [
        '3,200 orders were added by the join',
        'The join condition is invalid',
        'The orders table had duplicates already',
        'Some regions have more than one warehouse, so those orders appear once per warehouse',
      ],
      answer: 3,
      explain:
        'One row per matching pair. Counting orders from that result now overstates them, with no error.',
    },
    {
      kind: 'command',
      id: 'test4-left-join-count',
      prompt:
        'From `customers` and `subscriptions`, return how many rows come back when every customer is kept, named `rows_out`. Use `c` and `s`.',
      answer:
        'SELECT count(*) AS rows_out FROM customers c LEFT JOIN subscriptions s ON s.customer_id = c.id',
      accept: [
        sqlPattern(
          'SELECT count(*) AS rows_out FROM customers c LEFT JOIN subscriptions s ON s.customer_id = c.id',
        ),
      ],
      reject: [
        'SELECT count(*) AS rows_out FROM customers c JOIN subscriptions s ON s.customer_id = c.id',
        'SELECT count(*) AS rows_out FROM customers',
      ],
      explain:
        'Every customer survives and the ones with two subscriptions still appear twice, which is 488.',
    },
    {
      kind: 'quiz',
      id: 'test4-dropped-silently',
      question:
        'A monthly report joins accounts to their support cases with a plain `JOIN`, then counts accounts. Which accounts are missing?',
      options: [
        'The ones with no support case at all',
        'The ones created this month',
        'None, a join never removes rows',
        'The ones with more than one case',
      ],
      answer: 0,
      explain:
        'They are usually the ones the report was about, and nothing on the page says they were dropped.',
    },
    {
      kind: 'command',
      id: 'test4-find-missing',
      prompt:
        'From `customers` and `subscriptions`, return `c.company` for the customers no subscription points at. Use `c` and `s`, and test `s.id`.',
      answer:
        'SELECT c.company FROM customers c LEFT JOIN subscriptions s ON s.customer_id = c.id WHERE s.id IS NULL',
      accept: [
        sqlPattern(
          'SELECT c.company FROM customers c LEFT JOIN subscriptions s ON s.customer_id = c.id WHERE s.id IS NULL',
        ),
      ],
      reject: [
        'SELECT c.company FROM customers c JOIN subscriptions s ON s.customer_id = c.id WHERE s.id IS NULL',
        'SELECT c.company FROM customers c LEFT JOIN subscriptions s ON s.customer_id = c.id WHERE s.id = NULL',
      ],
      explain:
        'Keep them all, then keep the ones nothing arrived for. A plain join returns nothing here.',
    },
    {
      kind: 'quiz',
      id: 'test4-manufactured-nulls',
      question:
        'A `LEFT JOIN` result shows empty columns from the right-hand table. What does that mean?',
      options: [
        'Those values are empty in the right-hand table',
        'No matching row existed, so the join filled the columns with nothing',
        'The query needs a `WHERE` clause',
        'The right-hand table is empty',
      ],
      answer: 1,
      explain: 'A null in a result does not have to be a null in a table.',
    },
    {
      kind: 'command',
      id: 'test4-three-tables',
      prompt:
        'From `ticket_messages`, `tickets` and `customers`, return how many messages belong to customers in `Japan`, named `messages`. Use `m`, `t` and `c`.',
      answer:
        "SELECT count(*) AS messages FROM ticket_messages m JOIN tickets t ON t.id = m.ticket_id JOIN customers c ON c.id = t.customer_id WHERE c.country = 'Japan'",
      accept: [
        sqlPattern(
          "SELECT count(*) AS messages FROM ticket_messages m JOIN tickets t ON t.id = m.ticket_id JOIN customers c ON c.id = t.customer_id WHERE c.country = 'Japan'",
        ),
      ],
      reject: [
        "SELECT count(*) AS messages FROM ticket_messages m JOIN tickets t ON t.id = m.ticket_id WHERE t.country = 'Japan'",
        "SELECT count(*) AS messages FROM ticket_messages m JOIN customers c ON c.id = m.ticket_id WHERE c.country = 'Japan'",
      ],
      explain:
        'The middle table returns no columns and the query cannot reach the country without it.',
    },
    {
      kind: 'quiz',
      id: 'test4-safe-direction',
      question: 'Which of these cannot multiply rows?',
      options: [
        'Joining customers to their orders',
        'Joining orders to the one customer each belongs to',
        'Any join written with `LEFT JOIN`',
        'Any join between exactly two tables',
      ],
      answer: 1,
      explain:
        'Towards the table a pointer points at, exactly one row waits. The other way is the many.',
    },
    {
      kind: 'quiz',
      id: 'test4-the-check',
      question:
        'You have a count from a three-table join. Which check would catch a join that multiplied?',
      options: [
        'Compare `count(*)` with `count(DISTINCT id)` on the thing being counted',
        'Check the query returns no error',
        'Sort the result and read the first ten rows',
        'Rename the columns with `AS`',
      ],
      answer: 0,
      explain: 'When the two disagree, some rows were counted more than once.',
    },
    {
      kind: 'command',
      id: 'test4-group-across',
      prompt:
        'From `ticket_messages` and `tickets`, return each `t.priority` with how many messages it has, named `messages`, most first. Use `m` and `t`.',
      answer:
        'SELECT t.priority, count(*) AS messages FROM ticket_messages m JOIN tickets t ON t.id = m.ticket_id GROUP BY t.priority ORDER BY messages DESC',
      accept: [
        sqlPattern(
          'SELECT t.priority, count(*) AS messages FROM ticket_messages m JOIN tickets t ON t.id = m.ticket_id GROUP BY t.priority ORDER BY messages DESC',
        ),
      ],
      reject: [
        'SELECT t.priority, count(*) AS messages FROM ticket_messages m JOIN tickets t ON t.id = m.ticket_id ORDER BY messages DESC',
        'SELECT m.priority, count(*) AS messages FROM ticket_messages m GROUP BY m.priority ORDER BY messages DESC',
      ],
      explain: 'A joined result groups like any other, and neither table could answer this alone.',
    },
    {
      kind: 'quiz',
      id: 'test4-no-condition',
      question: 'What does `FROM orders, customers` with no join condition produce?',
      options: [
        'Only rows where the ids happen to match',
        'An error',
        'Every order paired with every customer',
        'The orders table unchanged',
      ],
      answer: 2,
      explain: 'On real tables that is millions of rows and it is almost never what anybody meant.',
    },
  ],
  lab: {
    brief:
      'Support conversations, traced back to the company that started them. Build the chain, then prove to yourself that adding one more table changes an answer it should not have touched.',
    objectives: [
      {
        id: 'test4-messages-and-tickets',
        text: 'Join `ticket_messages` to `tickets` and return how many rows come back',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 3051),
      },
      {
        id: 'test4-per-priority',
        text: 'Return each `priority` with how many messages it has, named `messages`, most first',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 4) &&
          hasColumns(result, ['messages']) &&
          isSortedBy(result, 'messages', 'desc'),
      },
      {
        id: 'test4-reach-the-country',
        text: 'Add `customers` and return how many messages belong to customers in `Japan`',
        check: ({ result, statement }) =>
          succeeded(result) &&
          usesKeyword(statement, 'JOIN') &&
          rowCountIs(result, 1) &&
          answerIs(result, 41),
      },
      {
        id: 'test4-keep-every-agent',
        text: 'Different tables: return every agent `name` with how many tickets they handled, named `tickets`, keeping every agent',
        check: ({ result, statement }) =>
          succeeded(result) && usesKeyword(statement, 'LEFT JOIN') && rowCountIs(result, 12),
      },
      {
        id: 'test4-catch-the-multiplier',
        text: 'Show the damage: join `tickets` to `customers` and then to `subscriptions`, returning the row count and the number of different tickets as `rows_out` and `real_tickets`',
        check: ({ result }) =>
          succeeded(result) &&
          columnsAre(result, ['rows_out', 'real_tickets']) &&
          rowsAre(result, [{ rows_out: 985, real_tickets: 816 }]),
      },
    ],
    solution: [
      'SELECT count(*) FROM ticket_messages m JOIN tickets t ON t.id = m.ticket_id',
      'SELECT t.priority, count(*) AS messages FROM ticket_messages m JOIN tickets t ON t.id = m.ticket_id GROUP BY t.priority ORDER BY messages DESC',
      "SELECT count(*) FROM ticket_messages m JOIN tickets t ON t.id = m.ticket_id JOIN customers c ON c.id = t.customer_id WHERE c.country = 'Japan'",
      'SELECT a.name, count(t.id) AS tickets FROM agents a LEFT JOIN tickets t ON t.agent_id = a.id GROUP BY a.name',
      'SELECT count(*) AS rows_out, count(DISTINCT t.id) AS real_tickets FROM tickets t JOIN customers c ON c.id = t.customer_id JOIN subscriptions s ON s.customer_id = c.id',
    ],
  },
};

export default test;
