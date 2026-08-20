import { defineSqlLesson } from '../../../authoring';

/**
 * The first lesson anyone sees.
 *
 * No queries, no drills, no console — on purpose. Someone who has never used a
 * database needs the three words explained before they are asked to type
 * anything, or every later lesson is built on a guess.
 *
 * It also names the engine. The course runs SQLite, Chapter 10 lesson 3 is
 * about where SQLite differs from Postgres and MySQL, and that lesson only pays
 * off if the learner was told which one they were using on the first screen.
 */
export default defineSqlLesson({
  slug: 'what-a-database-is',
  title: 'What a database is',
  summary:
    'Learn what a table, a row and a column are, what SQL is for, and which database this course runs on.',
  minutes: 6,
  objectives: [
    'Say what a table, a row and a column are',
    'Explain what SQL is used for',
    'Name the database this course runs on',
  ],
  read: [
    {
      type: 'paragraph',
      text: 'A **database** is a place where a program keeps its information. Almost every application you use has one behind it.',
    },
    {
      type: 'paragraph',
      text: 'When you buy something online, a database stores the order. When you open a support ticket, a database stores the ticket. The application is what you see. The database is what remembers.',
    },
    { type: 'heading', text: 'Tables, rows and columns' },
    {
      type: 'paragraph',
      text: 'Information in a database is kept in **tables**. A table looks like a spreadsheet. It has named columns across the top and rows underneath.',
    },
    {
      type: 'paragraph',
      text: 'Here are the first three rows of a table called `customers`. It is one of the tables you will use all course.',
    },
    {
      type: 'table',
      headers: ['id', 'company', 'country', 'signup_date', 'status'],
      rows: [
        ['1', 'Everline Logistics', 'United States', '2025-01-08', 'active'],
        ['2', 'Westford Foods', 'France', '2025-01-13', 'active'],
        ['3', 'Driftwood Logistics', 'Ireland', '2025-01-15', 'churned'],
      ],
    },
    {
      type: 'paragraph',
      text: 'A **column** is one named piece of information, the same for every row. `country` is a column.',
    },
    {
      type: 'paragraph',
      text: 'A **row** is one thing the table is about. Each row above is one customer.',
    },
    {
      type: 'paragraph',
      text: 'Every column holds the same kind of value all the way down. The `country` column holds text in every row. It never holds a date in one row and a price in the next.',
    },
    { type: 'heading', text: 'What SQL is' },
    {
      type: 'paragraph',
      text: '**SQL** is the language you use to ask a database questions. The letters stand for Structured Query Language. Most people say it as "sequel" or spell it out.',
    },
    {
      type: 'paragraph',
      text: 'You write a question, the database reads it, and it hands back rows. That exchange is called a **query**.',
    },
    {
      type: 'paragraph',
      text: 'SQL is not really a programming language. There are no loops to write and nothing to run in order. You describe the rows you want, and the database works out how to fetch them.',
    },
    {
      type: 'note',
      text: 'That is why people who find programming hard often find SQL manageable. It is closer to writing a careful sentence than to writing code.',
    },
    { type: 'heading', text: 'The database you will use' },
    {
      type: 'paragraph',
      text: 'This course runs on **SQLite**. It is a real database, not a simulation of one. The same program runs on phones, in browsers and inside aircraft.',
    },
    {
      type: 'paragraph',
      text: 'There are other databases. **PostgreSQL** and **MySQL** are the two you are most likely to meet at work. All three speak SQL, and nearly everything in this course is identical across them.',
    },
    {
      type: 'paragraph',
      text: 'Where they differ, the lesson will say so. The last chapter collects every difference in one place, so you leave knowing which parts travel.',
    },
    { type: 'heading', text: 'The tables in this course' },
    {
      type: 'paragraph',
      text: 'One database runs through every chapter. It belongs to a small software company that sells a subscription and runs a support desk.',
    },
    {
      type: 'table',
      headers: ['Table', 'One row is'],
      rows: [
        ['`customers`', 'A company that signed up'],
        ['`plans`', 'A price tier they can be on'],
        ['`subscriptions`', 'One customer on one plan'],
        ['`invoices`', 'One bill'],
        ['`agents`', 'A member of support staff'],
        ['`tickets`', 'One support request'],
        ['`ticket_messages`', 'One message inside a ticket'],
        ['`events`', 'One thing a customer did in the app'],
      ],
    },
    {
      type: 'paragraph',
      text: 'You do not need to remember these. You will meet them one at a time, and Chapter 9 teaches you how to explore a database you have never seen.',
    },
  ],
  commands: [],
  drills: [],
  quiz: [
    {
      id: 'what-is-a-row',
      question: 'In the `customers` table, what is one row?',
      options: [
        'One customer',
        'One country',
        'The name of a column',
        'Every customer in the table',
      ],
      answer: 0,
      explain:
        'A row is one of the things the table is about. The table is about customers, so a row is a customer.',
    },
    {
      id: 'what-is-a-column',
      question: 'What is true of a column?',
      options: [
        'It holds a different kind of value in each row',
        'It can only hold numbers',
        'It is one named piece of information, the same for every row',
        'There can only be one per table',
      ],
      answer: 2,
      explain:
        'A column is named once and means the same thing in every row. That is what makes it possible to ask for it by name.',
    },
    {
      id: 'what-sql-is-for',
      question: 'What is SQL for?',
      options: [
        'Designing the screens of an application',
        'Asking a database questions and getting rows back',
        'Making a computer start up faster',
        'Turning a spreadsheet into a chart',
      ],
      answer: 1,
      explain:
        'You describe the rows you want and the database works out how to fetch them. That exchange is a query.',
    },
    {
      id: 'which-database',
      question: 'Which database does this course run on?',
      options: ['MySQL', 'PostgreSQL', 'Microsoft Access', 'SQLite'],
      answer: 3,
      explain:
        'SQLite is a real database, and the queries you write here are the same ones you would write anywhere. The last chapter covers the differences.',
    },
  ],
  recap: {
    points: [
      'A **database** is where an application keeps its information.',
      'A **table** has named columns across the top and rows underneath.',
      'A **row** is one thing the table is about. A **column** is one named piece of information.',
      '**SQL** is the language for asking a database questions.',
      'This course runs on **SQLite**, and nearly everything here works the same on PostgreSQL and MySQL.',
    ],
    homework:
      'Think of an application you use often, and write down three tables it probably has. For each one, write what a single row would be. You will check your guesses against a real database in the next lesson.',
  },
});
