import { defineSqlLesson } from '../../../authoring';
import { answerIs, hasColumns, rowCountIs, sqlPattern, succeeded } from '../../../sql-checks';

/**
 * Dates, which is where dialects diverge most and where this engine is
 * quietly the most dangerous.
 *
 * Two behaviours here were measured rather than assumed, and both contradict
 * what a careful person would guess:
 *
 *   - `date('2026-01-31', '+1 month')` is `2026-03-03`, not the last day of
 *     February. Adding a month is not the operation people think it is.
 *   - **An impossible date is not rejected, it is rolled forward.**
 *     `date('2025-11-31')` returns `2025-12-01`. Only a bad *month* returns
 *     null. This is the one dirty-data fault the database will not help find,
 *     which is why the lesson ends on the comparison that exposes it.
 *
 * The heaviest `note` blocks in the course are here, because a learner moving
 * to PostgreSQL or MySQL will find almost none of this syntax.
 */
export default defineSqlLesson({
  slug: 'working-with-dates',
  title: 'Working with dates',
  summary:
    'Compare dates, pull the year or month out of one, do date arithmetic, and find a date that is quietly impossible.',
  minutes: 12,
  objectives: [
    'Extract the year or month from a stored date',
    'Group a report by month',
    'Recognise that an impossible date is accepted and rolled forward',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'Every date in this database is text, in the form `2026-08-21`. Some also carry a time.',
    },
    {
      type: 'terminal',
      lines: ['SELECT signup_date FROM customers ORDER BY id LIMIT 2'],
    },
    { type: 'table', headers: ['signup_date'], rows: [['2025-01-08'], ['2025-01-13']] },
    {
      type: 'paragraph',
      text: 'That layout is chosen, not accidental. Year first, then month, then day, each padded to a fixed width.',
    },
    {
      type: 'paragraph',
      text: 'Sorted as text, it sorts correctly as a date, which is why `ORDER BY signup_date` and `WHERE signup_date > ...` have worked since Chapter 1.',
    },
    {
      type: 'note',
      text: 'SQLite has no date type. PostgreSQL and MySQL do, and there a date column is stored as a number and displayed as text. Everything in this lesson is about SQLite text dates, and the function names differ everywhere else.',
    },
    { type: 'heading', text: 'Taking a date apart' },
    {
      type: 'paragraph',
      text: '`strftime()` pulls a piece out. The first argument is the shape you want, and `%Y` means the four-digit year.',
    },
    {
      type: 'terminal',
      lines: [
        "SELECT strftime('%Y', signup_date) AS year, count(*) AS customers",
        'FROM customers GROUP BY year ORDER BY year',
      ],
    },
    {
      type: 'table',
      headers: ['year', 'customers'],
      rows: [
        ['2025', '226'],
        ['2026', '174'],
      ],
    },
    {
      type: 'paragraph',
      text: 'A yearly report, from a column that holds no year. The piece was always there and `strftime` reads it out.',
    },
    {
      type: 'table',
      headers: ['Code', 'Gives'],
      rows: [
        ['`%Y`', 'Four-digit year'],
        ['`%m`', 'Month, 01 to 12'],
        ['`%d`', 'Day of the month'],
        ['`%H`', 'Hour, 00 to 23'],
      ],
    },
    {
      type: 'paragraph',
      text: 'They can be combined, and `%Y-%m` is the one you will use most.',
    },
    { type: 'heading', text: 'Grouping by month' },
    {
      type: 'paragraph',
      text: 'Grouping by the day gives hundreds of rows nobody reads. Grouping by year and month together gives a report.',
    },
    {
      type: 'terminal',
      lines: [
        "SELECT strftime('%Y-%m', signup_date) AS month, count(*) AS signups",
        'FROM customers GROUP BY month ORDER BY month LIMIT 4',
      ],
    },
    {
      type: 'table',
      headers: ['month', 'signups'],
      rows: [
        ['2025-01', '8'],
        ['2025-02', '10'],
        ['2025-03', '11'],
        ['2025-04', '20'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Group by `%Y-%m` rather than by `%m` alone. Grouping by the month on its own would add January 2025 to January 2026.',
    },
    { type: 'heading', text: 'Moving a date' },
    {
      type: 'paragraph',
      text: '`date()` normalises a value to `YYYY-MM-DD`, and it takes optional adjustments.',
    },
    { type: 'terminal', lines: ["SELECT date('2026-08-21', '+7 days') AS next_week"] },
    { type: 'table', headers: ['next_week'], rows: [['2026-08-28']] },
    {
      type: 'paragraph',
      text: 'Days behave. Months do not, and this catches almost everybody.',
    },
    { type: 'terminal', lines: ["SELECT date('2026-01-31', '+1 month') AS a_month_later"] },
    { type: 'table', headers: ['a_month_later'], rows: [['2026-03-03']] },
    {
      type: 'paragraph',
      text: 'The third of March. Adding one month to January gives February, and the 31st of February does not exist, so it rolls forward three days.',
    },
    {
      type: 'paragraph',
      text: 'That is not a bug and it is not unique to this database. It is what "a month later" means when nobody has said what should happen at the end of a short month.',
    },
    {
      type: 'note',
      text: 'If a report has to mean "the same day next month", say what you want at the end of January before you write it. Every database gets this slightly differently, and none of them will ask.',
    },
    { type: 'heading', text: 'The date that is wrong and is accepted anyway' },
    {
      type: 'paragraph',
      text: 'This is the important part of the lesson. There is no 31st of November.',
    },
    { type: 'terminal', lines: ["SELECT date('2025-11-31') AS november_31"] },
    { type: 'table', headers: ['november_31'], rows: [['2025-12-01']] },
    {
      type: 'paragraph',
      text: 'It was not rejected. It was rolled forward into December, silently, and a query built on it now reports the wrong month.',
    },
    {
      type: 'terminal',
      lines: ["SELECT date('2026-02-30') AS feb_30, date('2026-13-01') AS month_13"],
    },
    { type: 'table', headers: ['feb_30', 'month_13'], rows: [['2026-03-02', 'NULL']] },
    {
      type: 'paragraph',
      text: 'A bad day is rolled forward. A bad month is refused and comes back empty. Only one of the two failures is visible.',
    },
    { type: 'heading', text: 'Finding one' },
    {
      type: 'paragraph',
      text: 'The way to expose an impossible date is to compare a value with its own normalised self.',
    },
    {
      type: 'terminal',
      lines: [
        'SELECT count(*) AS suspicious FROM invoices',
        'WHERE date(issued_at) != date(substr(issued_at, 1, 10))',
      ],
    },
    { type: 'table', headers: ['suspicious'], rows: [['0']] },
    {
      type: 'paragraph',
      text: 'Zero, so this data is clean. Run that against a table somebody typed by hand and it will not be.',
    },
    {
      type: 'paragraph',
      text: 'Remember the shape rather than the query. A date that does not equal its own parsed value was never the date it appeared to be.',
    },
  ],
  commands: [
    { command: "strftime('%Y', date)", description: 'Pulls a piece out. `%Y`, `%m`, `%d`, `%H`.' },
    {
      command: "date(value, '+7 days')",
      description: 'Normalises a date and optionally moves it.',
    },
    {
      command: "strftime('%Y-%m', date)",
      description: 'Year and month together, for a monthly report.',
    },
  ],
  drills: [
    {
      id: 'extract-year',
      prompt:
        'From `customers`, return each signup year as `year` with how many signed up, named `customers`.',
      answer:
        "SELECT strftime('%Y', signup_date) AS year, count(*) AS customers FROM customers GROUP BY year",
      accept: [
        sqlPattern(
          "SELECT strftime('%Y', signup_date) AS year, count(*) AS customers FROM customers GROUP BY year",
        ),
      ],
      reject: [
        'SELECT signup_date AS year, count(*) AS customers FROM customers GROUP BY year',
        "SELECT strftime('%Y', signup_date) AS year, count(*) AS customers FROM customers",
      ],
      hint: 'A capital `%Y` gives the four-digit year, and the result still has to be grouped.',
      explain:
        'Write `%Y` rather than `%y`. The lowercase one gives two digits, which is a different answer.',
    },
    {
      id: 'group-by-month',
      prompt:
        'From `customers`, return each `%Y-%m` month as `month` with how many signed up, named `signups`, oldest first.',
      answer:
        "SELECT strftime('%Y-%m', signup_date) AS month, count(*) AS signups FROM customers GROUP BY month ORDER BY month",
      accept: [
        sqlPattern(
          "SELECT strftime('%Y-%m', signup_date) AS month, count(*) AS signups FROM customers GROUP BY month ORDER BY month",
        ),
      ],
      reject: [
        "SELECT strftime('%m', signup_date) AS month, count(*) AS signups FROM customers GROUP BY month ORDER BY month",
      ],
      explain: 'The year has to be in the group, or two Januaries become one row.',
    },
    {
      id: 'move-a-date',
      prompt: 'Return the date seven days after `2026-08-21`, named `next_week`.',
      answer: "SELECT date('2026-08-21', '+7 days') AS next_week",
      accept: [sqlPattern("SELECT date('2026-08-21', '+7 days') AS next_week")],
      reject: [
        "SELECT date('2026-08-21' + 7) AS next_week",
        "SELECT date('2026-08-21', '7 days') AS next_week",
      ],
      hint: 'The adjustment is text, and it needs its sign.',
      explain: 'Without the plus the adjustment is ignored, and you get the date back unchanged.',
    },
    {
      id: 'the-impossible-date',
      prompt: 'Return what `2025-11-31` normalises to, named `november_31`.',
      answer: "SELECT date('2025-11-31') AS november_31",
      accept: [sqlPattern("SELECT date('2025-11-31') AS november_31")],
      reject: ["SELECT '2025-11-31' AS november_31", "SELECT date('2025-11-30') AS november_31"],
      explain: 'December the first. It was accepted, moved, and nothing said so.',
    },
  ],
  lab: {
    brief:
      'Build a signup report by month, then go and look at what this database does with dates that cannot exist. The second half is the part worth remembering.',
    objectives: [
      {
        id: 'by-year',
        text: 'Return each signup year with how many customers signed up in it',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 2),
      },
      {
        id: 'by-month',
        text: 'Return each year-and-month with how many signed up, named `signups`, oldest first',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 18) && hasColumns(result, ['signups']),
      },
      {
        id: 'a-month-later',
        text: 'Return what one month after `2026-01-31` comes out as',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 1) && answerIs(result, '2026-03-03'),
      },
      {
        id: 'the-rolled-date',
        text: 'Return what `2026-02-30` normalises to',
        check: ({ result }) =>
          succeeded(result) && rowCountIs(result, 1) && answerIs(result, '2026-03-02'),
      },
      {
        id: 'the-refused-date',
        text: 'Return what `2026-13-01` normalises to, and see that a bad month behaves differently',
        check: ({ result }) => succeeded(result) && rowCountIs(result, 1) && answerIs(result, null),
      },
    ],
    solution: [
      "SELECT strftime('%Y', signup_date) AS year, count(*) AS customers FROM customers GROUP BY year",
      "SELECT strftime('%Y-%m', signup_date) AS month, count(*) AS signups FROM customers GROUP BY month ORDER BY month",
      "SELECT date('2026-01-31', '+1 month')",
      "SELECT date('2026-02-30')",
      "SELECT date('2026-13-01')",
    ],
  },
  quiz: [
    {
      id: 'why-iso',
      question: 'Why does `ORDER BY signup_date` sort correctly even though the column is text?',
      options: [
        'Year, month and day are in descending size and padded, so text order matches date order',
        'The database detects dates automatically',
        'Text always sorts as numbers',
        'It does not, and the results are in an arbitrary order',
      ],
      answer: 0,
      explain: 'That is the whole reason the format is written that way round.',
    },
    {
      id: 'group-by-month-only',
      question: "What is wrong with grouping a two-year report by `strftime('%m', ...)` alone?",
      options: [
        'It returns an error',
        'It sorts wrongly',
        'January 2025 and January 2026 become one row',
        'It only works on the first year',
      ],
      answer: 2,
      explain: 'The month without the year is not a period. Group by `%Y-%m`.',
    },
    {
      id: 'add-a-month',
      question: "What does `date('2026-01-31', '+1 month')` return?",
      options: ['`2026-02-28`', '`2026-02-29`', '`2026-03-03`', 'An error'],
      answer: 2,
      explain:
        'February has no 31st, so it rolls forward. Decide what you mean before you rely on it.',
    },
    {
      id: 'impossible-date',
      question: "What does `date('2025-11-31')` return?",
      options: [
        'Empty, because the date is impossible',
        'An error',
        '`2025-11-30`, the nearest real day',
        '`2025-12-01`, rolled forward',
      ],
      answer: 3,
      explain:
        'Accepted and moved, with nothing to tell you. A bad month returns empty; a bad day does not.',
    },
    {
      id: 'finding-bad-dates',
      question: 'How would you find stored dates that were never real?',
      options: [
        'Compare each value with its own normalised form and keep the ones that differ',
        'Sort by the date and read the ends',
        'Count the rows',
        'There is no way to find them',
      ],
      answer: 0,
      explain:
        'A value that does not equal its own parsed self was not the date it appeared to be.',
    },
  ],
  recap: {
    points: [
      'Dates here are text in `YYYY-MM-DD`, which is why sorting and comparing already worked.',
      "`strftime('%Y', ...)` pulls a piece out. `%Y-%m` is the one for a monthly report.",
      "`date(value, '+7 days')` moves a date, and the adjustment needs its sign.",
      'Adding a month to the 31st rolls into the next month, so say what you mean first.',
      'An impossible day is accepted and rolled forward. An impossible month returns empty.',
    ],
    homework:
      'Build a monthly report of invoices issued, with the count and the total. Then run `date` over a few dates you know are wrong, such as the 31st of April, and confirm which ones the database quietly accepts.',
  },
});
