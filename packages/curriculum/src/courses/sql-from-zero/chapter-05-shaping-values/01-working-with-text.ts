import { defineSqlLesson } from '../../../authoring';
import { answerIs, rowCountIs, sqlPattern, succeeded } from '../../../sql-checks';

/**
 * Text functions, and the chapter's first debt paid.
 *
 * Chapter 3 lesson 3 showed `GROUP BY country` splitting into 23 groups for 16
 * countries and said the fix was a text function in Chapter 5. This is it, and
 * the lesson is built to arrive there: `count(DISTINCT trim(country))` returns
 * 16, and the split the learner was told to live with closes on screen.
 *
 * `harborview logistics ltd.` is the other debt. Chapter 3 lesson 2 showed it
 * winning `max(company)` and explained why without offering a way round it.
 * `upper()` is that way round.
 */
export default defineSqlLesson({
  slug: 'working-with-text',
  title: 'Working with text',
  summary:
    'Join text together, change its case, cut it up, and clean the invisible whitespace that splits a group in two.',
  minutes: 11,
  objectives: [
    'Build one piece of text out of several columns',
    'Compare text without the case getting in the way',
    'Remove the whitespace that makes two identical-looking values different',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Every query so far returned columns exactly as they are stored. A function changes a value on its way out.',
    },
    {
      type: 'paragraph',
      text: 'Nothing in the table changes. The stored value is untouched and only the result is different.',
    },
    { type: 'heading', text: 'Joining text together' },
    {
      type: 'paragraph',
      text: 'Two vertical bars glue two pieces of text into one. Anything in quotes goes in as written.',
    },
    {
      type: 'terminal',
      lines: [
        "SELECT company || ' (' || country || ')' AS label FROM customers ORDER BY id LIMIT 3",
      ],
    },
    {
      type: 'table',
      headers: ['label'],
      rows: [
        ['Everline Logistics (United States)'],
        ['Westford Foods (France)'],
        ['Driftwood Logistics (Ireland)'],
      ],
    },
    {
      type: 'paragraph',
      text: 'One column out of two, plus the brackets and the space. The result needs a name, because `AS` is the only thing that can give it one.',
    },
    { type: 'heading', text: 'Case, and the thing it broke' },
    {
      type: 'paragraph',
      text: '`upper()` and `lower()` change the case of text. That matters more than it sounds.',
    },
    {
      type: 'paragraph',
      text: 'Chapter 3 found that `max(company)` returns `harborview logistics ltd.`, because every capital letter sorts before every lowercase one.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT max(company) AS last, max(upper(company)) AS last_ignoring_case FROM customers',
      ],
    },
    {
      type: 'table',
      headers: ['last', 'last_ignoring_case'],
      rows: [['harborview logistics ltd.', 'ZEPHYR TRAVEL']],
    },
    {
      type: 'paragraph',
      text: 'Two different answers to "which is last", and the second is the one a person meant. Putting both sides in the same case is how you compare text fairly.',
    },
    { type: 'heading', text: 'The whitespace that split a group' },
    {
      type: 'paragraph',
      text: 'Chapter 3 grouped `customers` by country and got 23 groups from 16 countries. Three rows read `Germany` and two of them had spaces on the end.',
    },
    { type: 'paragraph', text: '`trim()` removes the whitespace from both ends.' },
    {
      type: 'terminal',
      lines: [
        'SELECT count(DISTINCT country) AS raw, count(DISTINCT trim(country)) AS cleaned',
        'FROM customers',
      ],
    },
    { type: 'table', headers: ['raw', 'cleaned'], rows: [['23', '16']] },
    {
      type: 'paragraph',
      text: 'Sixteen, which is the number of countries. The problem you were told to notice in Chapter 3 is fixed by one word.',
    },
    {
      type: 'paragraph',
      text: 'Group by the cleaned value and the split disappears with it.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT trim(country) AS country, count(*) AS customers',
        "FROM customers WHERE trim(country) = 'Germany' GROUP BY trim(country)",
      ],
    },
    { type: 'table', headers: ['country', 'customers'], rows: [['Germany', '53']] },
    {
      type: 'paragraph',
      text: 'One row, 53 customers, where before there were three rows reading 50, 1 and 2.',
    },
    {
      type: 'note',
      text: 'This cleans the answer, not the data. The next query pays the same cost again, and every query after it. Fixing it properly means changing the stored values, which is Chapter 8.',
    },
    { type: 'heading', text: 'Measuring and cutting' },
    {
      type: 'paragraph',
      text: '`length()` counts the characters, which is how you find the whitespace in the first place.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT DISTINCT country, length(country) AS len',
        'FROM customers WHERE length(country) > length(trim(country)) ORDER BY country LIMIT 3',
      ],
    },
    {
      type: 'table',
      headers: ['country', 'len'],
      rows: [
        ['Australia ', '10'],
        ['Germany ', '8'],
        ['Germany  ', '9'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The screen shows nothing wrong with those values, and the length says everything. This is how you find dirty text you cannot see.',
    },
    {
      type: 'paragraph',
      text: '`substr()` takes a piece out, given a starting position and how many characters to take. It counts from 1, not from 0.',
    },
    { type: 'terminal', lines: ["SELECT substr('2026-08-21', 1, 4) AS year"] },
    { type: 'table', headers: ['year'], rows: [['2026']] },
    {
      type: 'paragraph',
      text: 'That works, and for a date there is a better tool two lessons from now. It is here because cutting a fixed-width code apart is a real job.',
    },
    { type: 'heading', text: 'Functions nest' },
    {
      type: 'paragraph',
      text: 'A function takes a value, and the value can be another function. `upper(trim(country))` cleans and then capitalises.',
    },
    {
      type: 'paragraph',
      text: 'Read them from the inside out, which is the order they run in.',
    },
  ],
  commands: [
    { command: '`a || b`', description: 'Joins two pieces of text into one.' },
    { command: 'upper(text)', description: 'Capitals. `lower()` does the opposite.' },
    { command: 'trim(text)', description: 'Removes whitespace from both ends.' },
    { command: 'length(text)', description: 'How many characters.' },
    { command: 'substr(text, from, count)', description: 'A piece of the text. Counts from 1.' },
  ],
  drills: [
    {
      id: 'concat-two-columns',
      prompt:
        'From `agents`, return the `name`, a space, and the `team` in brackets, as one column named `label`. Use the form `Ada Fenwick (Billing)`.',
      answer: "SELECT name || ' (' || team || ')' AS label FROM agents",
      accept: [sqlPattern("SELECT name || ' (' || team || ')' AS label FROM agents")],
      reject: [
        'SELECT name, team AS label FROM agents',
        "SELECT name + ' (' + team + ')' AS label FROM agents",
      ],
      hint: 'Two vertical bars, and the literal text in single quotes.',
      explain: 'A plus sign would try to add them as numbers, and gives 0.',
    },
    {
      id: 'trim-a-column',
      prompt:
        'From `customers`, return how many different countries there really are, named `countries`, ignoring whitespace.',
      answer: 'SELECT count(DISTINCT trim(country)) AS countries FROM customers',
      accept: [sqlPattern('SELECT count(DISTINCT trim(country)) AS countries FROM customers')],
      reject: [
        'SELECT count(DISTINCT country) AS countries FROM customers',
        'SELECT trim(count(DISTINCT country)) AS countries FROM customers',
      ],
      explain:
        'The trim goes on the value being counted, inside the brackets. That gives 16, not 23.',
    },
    {
      id: 'upper-a-column',
      prompt: 'From `plans`, return the `name` in capitals, named `shouty`.',
      answer: 'SELECT upper(name) AS shouty FROM plans',
      accept: [sqlPattern('SELECT upper(name) AS shouty FROM plans')],
      reject: ['SELECT name AS shouty FROM plans', 'SELECT uppercase(name) AS shouty FROM plans'],
      explain: 'Five letters, and `lower()` is its opposite.',
    },
    {
      id: 'find-the-whitespace',
      prompt:
        'From `customers`, return how many rows have whitespace on the ends of `country`, named `dirty`. Compare the length before and after trimming.',
      answer:
        'SELECT count(*) AS dirty FROM customers WHERE length(country) > length(trim(country))',
      accept: [
        sqlPattern(
          'SELECT count(*) AS dirty FROM customers WHERE length(country) > length(trim(country))',
        ),
      ],
      reject: [
        "SELECT count(*) AS dirty FROM customers WHERE country LIKE '% '",
        'SELECT count(*) AS dirty FROM customers WHERE length(country) = length(trim(country))',
      ],
      hint: 'A dirty value is longer than its own trimmed self.',
      explain: 'Nine rows, and none of them looks any different on screen.',
    },
  ],
  lab: {
    brief:
      'Close the loop on Chapter 3. Find the dirt, measure it, then produce the country report the way it should have looked all along.',
    objectives: [
      {
        id: 'the-raw-count',
        text: 'Return how many different `country` values there are, whitespace and all',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 23),
      },
      {
        id: 'the-real-count',
        text: 'Return how many there really are, ignoring whitespace',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 16),
      },
      {
        id: 'the-dirty-rows',
        text: 'Return how many customer rows have whitespace on the ends of `country`',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, 9),
      },
      {
        id: 'the-clean-report',
        text: 'Return each real country with how many customers it has, largest first',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 16),
      },
    ],
    solution: [
      'SELECT count(DISTINCT country) FROM customers',
      'SELECT count(DISTINCT trim(country)) FROM customers',
      'SELECT count(*) FROM customers WHERE length(country) > length(trim(country))',
      'SELECT trim(country) AS country, count(*) AS customers FROM customers GROUP BY trim(country) ORDER BY customers DESC',
    ],
  },
  quiz: [
    {
      id: 'what-a-function-changes',
      question: 'You run `SELECT upper(company) FROM customers`. What happens to the stored data?',
      options: [
        'Every company name is capitalised in the table',
        'The column is renamed',
        'The change applies until the session ends',
        'Nothing. Only the result is different',
      ],
      answer: 3,
      explain:
        'A function shapes a value on its way out. Changing what is stored is a different job.',
    },
    {
      id: 'why-groups-split',
      question:
        'Why does `count(DISTINCT country)` give 23 where `count(DISTINCT trim(country))` gives 16?',
      options: [
        'Seven values differ only by whitespace, which the database treats as different text',
        'Seven countries were added recently',
        '`DISTINCT` counts differently inside a function',
        'Trimming removes rows',
      ],
      answer: 0,
      explain: 'Two values that print the same and differ by a space are two values.',
    },
    {
      id: 'substr-counts-from',
      question: '`substr(text, 1, 4)` returns what?',
      options: [
        'Characters 1 to 4, counting from 1',
        'Characters 0 to 4, counting from 0',
        'The fourth character only',
        'Everything after the first four',
      ],
      answer: 0,
      explain: 'It counts from 1, which catches out anybody arriving from another language.',
    },
    {
      id: 'nesting',
      question: 'In `upper(trim(country))`, which runs first?',
      options: ['`upper`', '`trim`', 'They run together', 'It depends on the row'],
      answer: 1,
      explain: 'Inside out. The inner result is what the outer function receives.',
    },
  ],
  recap: {
    points: [
      '`||` joins pieces of text into one column, which needs a name from `AS`.',
      '`upper()` and `lower()` let you compare text without the case interfering.',
      '`trim()` removes the whitespace that makes two identical-looking values different.',
      '`length()` is how you find that whitespace, because the screen will not show it.',
      'A function shapes the result and never changes what is stored.',
    ],
    homework:
      'Write the country report twice, once grouping by `country` and once by `trim(country)`, and put the two row counts side by side. Then find which countries were split and by how many rows.',
  },
});
