import { defineSqlLesson } from '../../../authoring';
import { answerIs, rowCountIs, sqlPattern, succeeded, usesKeyword } from '../../../sql-checks';

/**
 * `LEFT JOIN`, and the pattern for finding what is missing.
 *
 * The 172 unassigned tickets have now been met three times: as the gap between
 * `count(*)` and `count(agent_id)` in Chapter 3, as the rows a plain join drops
 * at the end of the last lesson, and here as rows a `LEFT JOIN` keeps. One fact
 * from three directions is how it stops being a rule and starts being a model.
 *
 * `WHERE a.id IS NULL` is the lesson's second half and it is worth the space.
 * It is the only way to ask "which rows have nothing on the other side", and it
 * reads as nonsense until you see that the join manufactured those nulls.
 */
export default defineSqlLesson({
  slug: 'keeping-the-rows-with-no-match',
  title: 'Keeping the rows with no match',
  summary:
    'Use LEFT JOIN to keep every row on the left, and find the rows that matched nothing at all.',
  minutes: 11,
  objectives: [
    'Keep every row of the first table whether or not it matched',
    'Recognise the empty columns a LEFT JOIN produces',
    'Find the rows that have nothing on the other side',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'The last lesson ended with 900 tickets going in and 728 rows coming out. The other 172 have no agent, so they matched nothing.',
    },
    {
      type: 'paragraph',
      text: 'Sometimes that is what you want. Often it is a report that quietly leaves out the tickets nobody has picked up, which are the ones worth reading about.',
    },
    { type: 'heading', text: 'Keeping everything on the left' },
    {
      type: 'paragraph',
      text: '`LEFT JOIN` keeps every row of the table on the left, matched or not.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) AS rows_out',
        'FROM tickets t LEFT JOIN agents a ON a.id = t.agent_id',
      ],
    },
    { type: 'table', headers: ['rows_out'], rows: [['900']] },
    {
      type: 'paragraph',
      text: 'Nine hundred, which is every ticket. The word "left" means the table named before the join, which is `tickets`.',
    },
    { type: 'heading', text: 'What fills the gap' },
    {
      type: 'paragraph',
      text: 'A ticket with no agent still has to produce a row, and that row still has an agent column. The database fills it with nothing.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT t.subject, a.name AS agent',
        'FROM tickets t LEFT JOIN agents a ON a.id = t.agent_id',
        'WHERE t.agent_id IS NULL ORDER BY t.id LIMIT 3',
      ],
    },
    {
      type: 'table',
      headers: ['subject', 'agent'],
      rows: [
        ['Need a copy of last year invoices', 'NULL'],
        ['Request for a signed security questionnaire', 'NULL'],
        ['API returns 401 with a valid key', 'NULL'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The empty box from Chapter 2, arriving from a new direction. `agents` has no row for these tickets, so every agent column is empty.',
    },
    {
      type: 'note',
      text: 'These nulls were not stored anywhere. The join made them, because the shape of a result is fixed and there was nothing to put in those columns. That is worth holding on to: a null in a result does not always mean a null in a table.',
    },
    { type: 'heading', text: 'Finding what is missing' },
    {
      type: 'paragraph',
      text: 'That leads to a pattern you will use constantly. To find the rows with nothing on the other side, keep them all and then keep only the empty ones.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) AS unassigned',
        'FROM tickets t LEFT JOIN agents a ON a.id = t.agent_id',
        'WHERE a.id IS NULL',
      ],
    },
    { type: 'table', headers: ['unassigned'], rows: [['172']] },
    {
      type: 'paragraph',
      text: 'Read it in the order it runs. Keep every ticket, attach an agent where there is one, then keep only the rows where no agent arrived.',
    },
    {
      type: 'paragraph',
      text: 'The test is on `a.id`, a column that can never be empty in `agents` itself. Empty there means the row came from the join, not from the table.',
    },
    { type: 'heading', text: 'The same 172, three ways' },
    {
      type: 'paragraph',
      text: 'You have now met this number three times, and each route is worth recognising.',
    },
    {
      type: 'table',
      headers: ['Question', 'Answer'],
      rows: [
        ['`count(*)` minus `count(agent_id)`', 'Chapter 3, one table'],
        ['`WHERE agent_id IS NULL`', 'Chapter 2, one table'],
        ['`LEFT JOIN` then `WHERE a.id IS NULL`', 'This lesson, two tables'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Here all three agree, because the pointer is either filled or empty. The join version is the one that keeps working when the pointer holds an id that no longer exists.',
    },
    { type: 'heading', text: 'Which table goes on the left' },
    {
      type: 'paragraph',
      text: 'It matters, and it is the only thing to get right. The left table is the one you want all of.',
    },
    {
      type: 'paragraph',
      text: 'Every ticket with its agent means tickets on the left. Every agent with their tickets, including the ones with none, means agents on the left.',
    },
    {
      type: 'paragraph',
      text: 'Ask which list must be complete, and put that table first.',
    },
  ],
  commands: [
    {
      command: 'LEFT JOIN other ON condition',
      description:
        'Keeps every row of the left table, filling the right with nothing where it did not match.',
    },
    {
      command: 'WHERE other.id IS NULL',
      description: 'After a `LEFT JOIN`, keeps only the rows that matched nothing.',
    },
  ],
  drills: [
    {
      id: 'left-join-count',
      prompt:
        'From `tickets` and `agents`, return how many rows a `LEFT JOIN` on the agent produces, named `rows_out`. Use `t` and `a`.',
      answer: 'SELECT count(*) AS rows_out FROM tickets t LEFT JOIN agents a ON a.id = t.agent_id',
      accept: [
        sqlPattern(
          'SELECT count(*) AS rows_out FROM tickets t LEFT JOIN agents a ON a.id = t.agent_id',
        ),
      ],
      reject: [
        'SELECT count(*) AS rows_out FROM tickets t JOIN agents a ON a.id = t.agent_id',
        'SELECT count(*) AS rows_out FROM tickets t RIGHT JOIN agents a ON a.id = t.agent_id',
      ],
      explain: 'Every ticket survives, so the answer is the size of the left table.',
    },
    {
      id: 'find-the-unmatched',
      prompt:
        'From `tickets` and `agents`, return `t.subject` for the tickets that matched no agent. Use a `LEFT JOIN` and test `a.id`.',
      answer:
        'SELECT t.subject FROM tickets t LEFT JOIN agents a ON a.id = t.agent_id WHERE a.id IS NULL',
      accept: [
        sqlPattern(
          'SELECT t.subject FROM tickets t LEFT JOIN agents a ON a.id = t.agent_id WHERE a.id IS NULL',
        ),
      ],
      reject: [
        'SELECT t.subject FROM tickets t JOIN agents a ON a.id = t.agent_id WHERE a.id IS NULL',
        'SELECT t.subject FROM tickets t LEFT JOIN agents a ON a.id = t.agent_id WHERE a.id = NULL',
      ],
      hint: 'Keep them all first, then keep only the ones where nothing arrived.',
      explain: 'A plain join would have dropped those rows before `WHERE` could look at them.',
    },
    {
      id: 'left-join-customers',
      prompt:
        'From `customers` and `subscriptions`, return `c.company` for the customers that no subscription points at. Use `c` and `s`, and test `s.id`.',
      answer:
        'SELECT c.company FROM customers c LEFT JOIN subscriptions s ON s.customer_id = c.id WHERE s.id IS NULL',
      accept: [
        sqlPattern(
          'SELECT c.company FROM customers c LEFT JOIN subscriptions s ON s.customer_id = c.id WHERE s.id IS NULL',
        ),
      ],
      reject: [
        'SELECT c.company FROM customers c JOIN subscriptions s ON s.customer_id = c.id WHERE s.id IS NULL',
        'SELECT c.company FROM customers c LEFT JOIN subscriptions s ON s.id = c.id WHERE s.id IS NULL',
      ],
      explain:
        'The customers must be complete, so `customers` goes on the left. Thirty-eight of them have no subscription.',
    },
  ],
  lab: {
    brief:
      'Find what is missing, twice. Start by proving the difference between the two joins, then use the pattern on a second pair of tables.',
    objectives: [
      {
        id: 'inner-count',
        text: 'Return how many rows a plain `JOIN` between `tickets` and `agents` produces',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 728),
      },
      {
        id: 'left-count',
        text: 'Return how many rows the same join produces as a `LEFT JOIN`',
        check: ({ result, statement }) =>
          succeeded(result) &&
          usesKeyword(statement, 'LEFT JOIN') &&
          rowCountIs(result, 1) &&
          answerIs(result, 900),
      },
      {
        id: 'the-difference',
        text: 'Return the subjects of the tickets that matched no agent, using the `LEFT JOIN`',
        check: ({ result, statement }) =>
          succeeded(result) && usesKeyword(statement, 'LEFT JOIN') && rowCountIs(result, 172),
      },
      {
        id: 'customers-with-nothing',
        text: 'Now the same pattern on `customers` and `subscriptions`: return how many customers no subscription points at',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 38),
      },
    ],
    solution: [
      'SELECT count(*) FROM tickets t JOIN agents a ON a.id = t.agent_id',
      'SELECT count(*) FROM tickets t LEFT JOIN agents a ON a.id = t.agent_id',
      'SELECT t.subject FROM tickets t LEFT JOIN agents a ON a.id = t.agent_id WHERE a.id IS NULL',
      'SELECT count(*) FROM customers c LEFT JOIN subscriptions s ON s.customer_id = c.id WHERE s.id IS NULL',
    ],
  },
  quiz: [
    {
      id: 'which-side-is-kept',
      question: 'In `FROM tickets t LEFT JOIN agents a`, which rows are guaranteed to appear?',
      options: [
        'Every agent',
        'Only the pairs that matched',
        'Every combination of the two',
        'Every ticket',
      ],
      answer: 3,
      explain: 'The left table is the one named first, and every one of its rows survives.',
    },
    {
      id: 'where-nulls-come-from',
      question: 'A `LEFT JOIN` result has empty agent columns. Where did those nulls come from?',
      options: [
        'The join made them, because there was no matching row to fill the columns',
        'The `agents` table stores them',
        'The ticket was deleted',
        'They are an error and the query should be rewritten',
      ],
      answer: 0,
      explain: 'A null in a result does not have to be a null in a table.',
    },
    {
      id: 'finding-missing',
      question: 'How do you list the rows that matched nothing?',
      options: [
        'A plain `JOIN` with `WHERE other.id IS NULL`',
        'Compare `count(*)` before and after',
        'A `LEFT JOIN` with `WHERE other.id IS NULL`',
        'It cannot be done in one query',
      ],
      answer: 2,
      explain:
        'A plain join drops those rows before `WHERE` ever sees them, so it returns nothing.',
    },
    {
      id: 'choosing-the-left',
      question:
        'You want every agent listed, including any with no tickets. Which table goes first?',
      options: ['`tickets`', '`agents`', 'Either', 'Neither, use a plain `JOIN`'],
      answer: 1,
      explain: 'Put the list that must be complete on the left. That is the only decision to make.',
    },
  ],
  recap: {
    points: [
      '`LEFT JOIN` keeps every row of the table named first, matched or not.',
      'Unmatched rows get empty columns from the other table, made by the join.',
      '`WHERE other.id IS NULL` after a `LEFT JOIN` finds the rows that matched nothing.',
      'The same test after a plain `JOIN` returns nothing, because those rows were already dropped.',
      'The table that must be complete goes on the left.',
    ],
    homework:
      'List every agent alongside how many tickets they handled, including any agent with none. Decide which table goes on the left before you write it, then check whether all twelve agents appear.',
  },
});
