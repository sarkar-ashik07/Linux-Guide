import { defineSqlLesson } from '../../../authoring';
import { hasNoRows, rowCountIs, sqlPattern, succeeded, valuesOf } from '../../../sql-checks';

/**
 * `NULL`, and the wrong answers it produces quietly.
 *
 * The most important lesson in the first half of the course. Three-valued logic
 * silently corrupts `COUNT(column)` in Chapter 3 and `LEFT JOIN` in Chapter 4,
 * so it has to be understood before either — and it is where self-taught
 * analysts most often carry a wrong model for years.
 *
 * The lesson leads with the trap rather than the definition, because `!=`
 * dropping rows is a thing the learner can see happen before it is explained.
 */
export default defineSqlLesson({
  slug: 'the-empty-box',
  title: 'The empty box',
  summary:
    'Understand what NULL means, test for it with IS NULL, and see why an ordinary comparison silently drops the rows that have none.',
  minutes: 10,
  objectives: [
    'Say what `NULL` means and what it does not mean',
    'Test for a missing value with `IS NULL` and `IS NOT NULL`',
    'Explain why `!=` leaves out rows that hold no value',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Some boxes in a table are empty. A subscription that is still running has no cancellation date, because it has not been cancelled.',
    },
    {
      type: 'paragraph',
      text: 'A database writes that emptiness as **NULL**. It is not zero, and it is not an empty piece of text. It means the value is not known or does not apply.',
    },
    {
      type: 'terminal',
      lines: ['SELECT id, customer_id, cancelled_at FROM subscriptions ORDER BY id LIMIT 4'],
    },
    {
      type: 'table',
      headers: ['id', 'customer_id', 'cancelled_at'],
      rows: [
        ['1', '1', '2026-04-14'],
        ['2', '2', 'NULL'],
        ['3', '4', 'NULL'],
        ['4', '5', '2025-07-20'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The console prints `NULL` so you can tell it from an empty piece of text. They are different values and only one of them means "nothing here".',
    },
    { type: 'heading', text: 'The trap' },
    {
      type: 'paragraph',
      text: 'There are 450 subscriptions. Suppose you want every subscription except one cancelled on a particular day.',
    },
    {
      type: 'terminal',
      lines: ["SELECT id FROM subscriptions WHERE cancelled_at != '2026-01-05'"],
    },
    {
      type: 'paragraph',
      text: 'You would expect 449 rows. You get 176.',
    },
    {
      type: 'warning',
      text: 'The 274 subscriptions that have never been cancelled were all left out, and nothing said so. The query ran and returned rows.',
    },
    {
      type: 'paragraph',
      text: 'Here is why. A comparison against `NULL` does not give true or false. It gives **unknown**, and `WHERE` keeps a row only when the condition is true.',
    },
    {
      type: 'paragraph',
      text: 'Is an unknown date different from `2026-01-05`? Nobody can say. So the row is not kept.',
    },
    { type: 'heading', text: 'Nothing equals NULL' },
    {
      type: 'paragraph',
      text: 'The same rule breaks the obvious way of looking for empty boxes.',
    },
    { type: 'terminal', lines: ['SELECT id FROM subscriptions WHERE cancelled_at = NULL'] },
    { type: 'terminal', caption: 'The result', lines: ['No rows.'] },
    {
      type: 'paragraph',
      text: 'No error, and no rows, ever. `NULL` is not equal to anything — including another `NULL`.',
    },
    {
      type: 'paragraph',
      text: 'Two boxes being empty does not make their contents the same. Nobody knows what either one holds.',
    },
    { type: 'heading', text: 'The right way to ask' },
    {
      type: 'paragraph',
      text: '`IS NULL` and `IS NOT NULL` are the only tests that work.',
    },
    {
      type: 'terminal',
      lines: ['SELECT id, customer_id FROM subscriptions WHERE cancelled_at IS NULL'],
    },
    {
      type: 'table',
      headers: ['id', 'customer_id'],
      rows: [
        ['2', '2'],
        ['3', '4'],
        ['6', '7'],
        ['7', '8'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The first four of 274 rows. Those are the subscriptions still running.',
    },
    {
      type: 'paragraph',
      text: '`IS NOT NULL` gives the other 176, and 274 plus 176 is 450. Together they account for every row, which the `!=` query did not.',
    },
    {
      type: 'note',
      text: 'That check is worth making a habit. When a filter and its opposite do not add up to the whole table, a `NULL` is usually the reason.',
    },
    { type: 'heading', text: 'Getting the rows back' },
    {
      type: 'paragraph',
      text: 'If you want the empty ones included, say so.',
    },
    {
      type: 'terminal',
      lines: [
        "SELECT id FROM subscriptions WHERE cancelled_at != '2026-01-05' OR cancelled_at IS NULL",
      ],
    },
    {
      type: 'paragraph',
      text: 'That returns 449 rows, which was the question all along.',
    },
    {
      type: 'paragraph',
      text: 'The lesson is not that `!=` is broken. It is that a column which allows empty boxes needs you to decide what should happen to them.',
    },
  ],
  commands: [
    { command: 'NULL', description: 'The absence of a value. Not zero, and not empty text.' },
    { command: 'IS NULL', description: 'True when the box is empty.' },
    { command: 'IS NOT NULL', description: 'True when the box holds any value.' },
  ],
  drills: [
    {
      id: 'find-the-empty',
      prompt: 'From `tickets`, return `subject` for every ticket that has no `agent_id`.',
      answer: 'SELECT subject FROM tickets WHERE agent_id IS NULL',
      accept: [sqlPattern('SELECT subject FROM tickets WHERE agent_id IS NULL')],
      reject: [
        'SELECT subject FROM tickets WHERE agent_id = NULL',
        "SELECT subject FROM tickets WHERE agent_id = ''",
        'SELECT subject FROM tickets WHERE agent_id IS NOT NULL',
      ],
      hint: 'The word `IS`, not an equals sign.',
      explain:
        'These are the tickets nobody has picked up. `= NULL` would return nothing at all and give no hint why.',
    },
    {
      id: 'find-the-filled',
      prompt: 'From `subscriptions`, return `id` for every subscription that has been cancelled.',
      answer: 'SELECT id FROM subscriptions WHERE cancelled_at IS NOT NULL',
      accept: [sqlPattern('SELECT id FROM subscriptions WHERE cancelled_at IS NOT NULL')],
      reject: [
        'SELECT id FROM subscriptions WHERE cancelled_at IS NULL',
        'SELECT id FROM subscriptions WHERE cancelled_at != NULL',
      ],
      explain: 'Having a cancellation date is what "cancelled" means in this table.',
    },
    {
      id: 'keep-the-empty',
      prompt:
        'From `tickets`, return `subject` for every ticket not resolved on `2026-05-01`, and keep the ones still open as well.',
      answer:
        "SELECT subject FROM tickets WHERE resolved_at != '2026-05-01' OR resolved_at IS NULL",
      accept: [
        sqlPattern(
          "SELECT subject FROM tickets WHERE resolved_at != '2026-05-01' OR resolved_at IS NULL",
        ),
      ],
      reject: [
        "SELECT subject FROM tickets WHERE resolved_at != '2026-05-01'",
        "SELECT subject FROM tickets WHERE resolved_at != '2026-05-01' AND resolved_at IS NULL",
      ],
      hint: 'Two conditions joined by `OR`.',
      explain:
        'A ticket still open has no resolution date, so `!=` alone would drop all 135 of them.',
    },
  ],
  lab: {
    brief:
      'Prove the trap to yourself on a table you have not used for it. Count the two halves, then show they do not add up until you handle the empty boxes.',
    objectives: [
      {
        id: 'unassigned-tickets',
        text: 'Return the `subject` of every ticket that has no agent',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 172),
      },
      {
        id: 'assigned-tickets',
        text: 'Return the `subject` and `agent_id` of every ticket that does have one',
        check: ({ result }) =>
          succeeded(result) &&
          rowCountIs(result, 728) &&
          valuesOf(result, 'agent_id').every((value) => value !== null),
      },
      {
        id: 'nothing-equals-null',
        text: 'Show that comparing a column to `NULL` with `=` returns no rows at all',
        check: ({ statement, result }) =>
          succeeded(result) && hasNoRows(result) && /=\s*NULL/i.test(statement),
      },
    ],
    solution: [
      'SELECT subject FROM tickets WHERE agent_id IS NULL',
      'SELECT subject, agent_id FROM tickets WHERE agent_id IS NOT NULL',
      'SELECT subject FROM tickets WHERE agent_id = NULL',
    ],
  },
  quiz: [
    {
      id: 'what-null-means',
      question: 'What does `NULL` mean in a column that holds a price?',
      options: [
        'The price is zero',
        'No price is recorded',
        'The price is an empty piece of text',
        'The row is deleted',
      ],
      answer: 1,
      explain: 'Zero is a price. `NULL` is the absence of one, and the two are different answers.',
    },
    {
      id: 'null-equals-null',
      question: 'Is `NULL = NULL` true?',
      options: [
        'Yes, they are both empty',
        'Only for text columns',
        'No, the answer is unknown',
        'It raises an error',
      ],
      answer: 2,
      explain:
        'Two empty boxes tell you nothing about whether their contents match, so the answer is neither true nor false.',
    },
    {
      id: 'why-rows-vanish',
      question:
        "A table has 450 rows. `WHERE cancelled_at != '2026-01-05'` returns 176. Where did the rest go?",
      options: [
        'They were deleted by the query',
        'They are duplicates and were removed',
        'They failed the sort',
        'They hold `NULL`, so the comparison was unknown rather than true',
      ],
      answer: 3,
      explain: '`WHERE` keeps a row only when the condition is true. Unknown is not true.',
    },
    {
      id: 'adding-up',
      question:
        'A filter returns 176 rows and its opposite returns 274, in a 450-row table. What does that tell you?',
      options: [
        'Both filters are correct and account for every row',
        'One of them is sorted wrongly',
        'The table has duplicates',
        'Nothing can be concluded',
      ],
      answer: 0,
      explain:
        '176 plus 274 is 450, so no row was silently dropped. When the halves do not add up, suspect a `NULL`.',
    },
  ],
  recap: {
    points: [
      '`NULL` means no value. It is not zero and not empty text.',
      'Comparing anything to `NULL` gives unknown, and `WHERE` keeps only what is true.',
      'So `!=` silently leaves out every row whose value is missing.',
      '`= NULL` never matches anything, not even another `NULL`.',
      'Use `IS NULL` and `IS NOT NULL`, and check that the two halves add up to the whole table.',
    ],
    homework:
      'Take any table with a column that can be empty, and run a filter and its exact opposite. Add the two row counts together, and see whether they match the size of the whole table.',
  },
});
