/**
 * The SQL half of the lab model.
 *
 * Two things are proved here. First, that a lesson can be authored against a
 * database instead of a shell and be validated exactly as strictly — the
 * generic `Lab<C>` is only worth having if the gates still apply. Second, that
 * the SQL objective helpers assert on results and state rather than on the text
 * a learner typed, because that is the rule the whole file exists to keep.
 *
 * The database here is a fake. That is the point of declaring `QueryEngine` in
 * this package as a structural interface: the curriculum never imports the
 * engine, so its own tests do not need one.
 */

import { describe, expect, it } from 'vitest';
import { defineLesson, defineSqlLesson } from '../src/authoring';
import { stepsFor } from '../src/index';
import { resolveCourses } from '../src/resolve';
import { lessonSchema, sqlLabSchema, sqlLessonSchema } from '../src/schema';
import * as sql from '../src/sql-checks';
import type { QueryRow } from '../src/sql-checks';
import type { CourseInput, QueryEngine, QueryResult, SqlObjectiveContext } from '../src/types';

// ---------------------------------------------------------------------------
// A fake database
// ---------------------------------------------------------------------------

function ok(columns: string[], rows: unknown[][], changes = 0): QueryResult {
  return { columns, rows, changes, error: null };
}

function boom(message: string): QueryResult {
  return { columns: [], rows: [], changes: 0, error: message };
}

/** Turns records into the columns-and-rows shape an engine returns. */
function resultOf(records: QueryRow[], columns?: string[]): QueryResult {
  const names = columns ?? Object.keys(records[0] ?? {});
  return ok(
    names,
    records.map((record) => names.map((name) => record[name])),
  );
}

/**
 * A database that answers `SELECT * FROM "table"` and any canned query.
 *
 * Enough to exercise every helper, and it satisfies `QueryEngine` structurally
 * — which is the property the real engine has to satisfy too.
 */
function fakeDb(
  tables: Record<string, QueryRow[]>,
  canned: Record<string, QueryResult> = {},
): QueryEngine {
  return {
    exec(statement: string): QueryResult {
      const trimmed = statement.trim();
      const answer = canned[trimmed];
      if (answer) return answer;

      const match = /^SELECT \* FROM "(.+?)"( LIMIT 0)?$/.exec(trimmed);
      if (!match) return boom(`the fake cannot run: ${trimmed}`);

      const rows = tables[match[1] ?? ''];
      if (!rows) return boom(`no such table: ${match[1] ?? ''}`);
      return resultOf(match[2] ? [] : rows, Object.keys(rows[0] ?? {}));
    },
  };
}

const CUSTOMERS: QueryRow[] = [
  { id: 1, company: 'Ardent', country: 'Spain', cancelled_at: null },
  { id: 2, company: 'Beacon', country: 'Chile', cancelled_at: '2024-03-01' },
  { id: 3, company: 'Cinder', country: 'Spain', cancelled_at: null },
];

const DB = fakeDb({ customers: CUSTOMERS });

// ---------------------------------------------------------------------------
// Reading a result
// ---------------------------------------------------------------------------

describe('reading a result', () => {
  const byCountry = ok(
    ['country', 'customers'],
    [
      ['Spain', 2],
      ['Chile', 1],
    ],
  );

  it('pairs values with their column names', () => {
    expect(sql.toRows(byCountry)).toEqual([
      { country: 'Spain', customers: 2 },
      { country: 'Chile', customers: 1 },
    ]);
  });

  it('finds a row whatever order the columns came in', () => {
    // The rule the whole file is built on. Selecting the same two columns the
    // other way round is a right answer, and the check must say so.
    const swapped = ok(
      ['customers', 'country'],
      [
        [2, 'Spain'],
        [1, 'Chile'],
      ],
    );
    expect(sql.hasRow(byCountry, { country: 'Spain', customers: 2 })).toBe(true);
    expect(sql.hasRow(swapped, { country: 'Spain', customers: 2 })).toBe(true);
  });

  it('ignores columns the goal did not name', () => {
    expect(sql.hasRow(byCountry, { country: 'Chile' })).toBe(true);
    expect(sql.hasRow(byCountry, { country: 'Peru' })).toBe(false);
  });

  it('matches column names case-insensitively', () => {
    expect(sql.hasRow(byCountry, { COUNTRY: 'Spain' })).toBe(true);
    expect(sql.hasColumns(byCountry, ['Customers'])).toBe(true);
  });

  it('counts rows and checks the column list', () => {
    expect(sql.rowCountIs(byCountry, 2)).toBe(true);
    expect(sql.rowCountIs(byCountry, 3)).toBe(false);
    expect(sql.columnsAre(byCountry, ['customers', 'country'])).toBe(true);
    expect(sql.columnsAre(byCountry, ['country'])).toBe(false);
    expect(sql.columnsAreInOrder(byCountry, ['country', 'customers'])).toBe(true);
    expect(sql.columnsAreInOrder(byCountry, ['customers', 'country'])).toBe(false);
  });

  it('compares a whole result, with and without order', () => {
    const reversed = [
      { country: 'Chile', customers: 1 },
      { country: 'Spain', customers: 2 },
    ];
    expect(sql.rowsAre(byCountry, reversed)).toBe(true);
    expect(sql.rowsAreInOrder(byCountry, reversed)).toBe(false);
    expect(sql.rowsAreInOrder(byCountry, [...reversed].reverse())).toBe(true);
  });

  it('counts a duplicate row rather than collapsing it', () => {
    const twice = ok(['plan'], [['Pro'], ['Pro']]);
    expect(sql.rowsAre(twice, [{ plan: 'Pro' }, { plan: 'Pro' }])).toBe(true);
    expect(sql.rowsAre(twice, [{ plan: 'Pro' }])).toBe(false);
  });

  it('reads a single-cell answer', () => {
    expect(sql.answerIs(ok(['n'], [[412]]), 412)).toBe(true);
    expect(sql.answerIs(ok(['n'], [[412]]), 411)).toBe(false);
    // Two columns is not an answer to "how many".
    expect(sql.answerIs(ok(['n', 'm'], [[412, 1]]), 412)).toBe(false);
  });

  it('allows a tolerance for an average', () => {
    expect(sql.nearly(19.9966, 20, 0.01)).toBe(true);
    expect(sql.nearly(19.9, 20, 0.01)).toBe(false);
    expect(sql.nearly('20', 20)).toBe(false);
  });

  it('treats a database boolean and a missing value sensibly', () => {
    expect(sql.sameValue(1, true)).toBe(true);
    expect(sql.sameValue(0, false)).toBe(true);
    expect(sql.sameValue(undefined, null)).toBe(true);
    // Types are a lesson of their own. Ten is not "10".
    expect(sql.sameValue('10', 10)).toBe(false);
  });

  it('sees a sort without pinning the values', () => {
    const sorted = ok(['name'], [['Ardent'], ['Beacon'], ['Cinder']]);
    expect(sql.isSortedBy(sorted, 'name')).toBe(true);
    expect(sql.isSortedBy(sorted, 'name', 'desc')).toBe(false);
    expect(sql.isSortedBy(ok(['n'], [[9], [10]]), 'n')).toBe(true);
    // Sorted as text, 10 comes before 9 — which is the bug the lesson teaches.
    expect(sql.isSortedBy(ok(['n'], [['10'], ['9']]), 'n')).toBe(true);
  });

  it('says nothing about a column that is not there', () => {
    expect(sql.valuesOf(byCountry, 'nope')).toEqual([]);
  });
});

describe('a query that went wrong', () => {
  const failure = boom('no such column: naem');

  it('separates a failure from an empty result', () => {
    expect(sql.failed(failure)).toBe(true);
    expect(sql.succeeded(failure)).toBe(false);
    // An empty answer is a successful query, and the two must not be confused.
    expect(sql.hasNoRows(ok(['id'], []))).toBe(true);
    expect(sql.hasNoRows(failure)).toBe(false);
  });

  it('reads the database s own message', () => {
    expect(sql.errorMentions(failure, 'no such column')).toBe(true);
    expect(sql.errorMentions(failure, 'syntax')).toBe(false);
    expect(sql.errorMentions(ok(['id'], []), 'no such column')).toBe(false);
  });

  it('never counts a failed query as a right answer', () => {
    expect(sql.rowCountIs(failure, 0)).toBe(false);
    expect(sql.isSortedBy(failure, 'name')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Reading the database
// ---------------------------------------------------------------------------

describe('reading the database itself', () => {
  it('finds a table, and does not invent one', () => {
    expect(sql.tableExists(DB, 'customers')).toBe(true);
    expect(sql.tableExists(DB, 'invoices')).toBe(false);
  });

  it('lists a table s columns', () => {
    expect(sql.columnsIn(DB, 'customers')).toEqual(['id', 'company', 'country', 'cancelled_at']);
    expect(sql.hasColumn(DB, 'customers', 'COUNTRY')).toBe(true);
    expect(sql.hasColumn(DB, 'customers', 'revenue')).toBe(false);
  });

  it('asks what is in the table rather than what was typed', () => {
    expect(sql.tableHasRow(DB, 'customers', { company: 'Ardent', country: 'Spain' })).toBe(true);
    expect(sql.tableHasRow(DB, 'customers', { company: 'Ardent', country: 'Chile' })).toBe(false);
    expect(sql.tableLacksRow(DB, 'customers', { company: 'Delta' })).toBe(true);
    expect(sql.tableRowCountIs(DB, 'customers', 3)).toBe(true);
  });

  it('matches a null the way a goal would write it', () => {
    expect(sql.tableHasRow(DB, 'customers', { company: 'Ardent', cancelled_at: null })).toBe(true);
  });

  it('reports a missing table as false rather than throwing', () => {
    expect(sql.tableLacksRow(DB, 'nope', { id: 1 })).toBe(false);
    expect(sql.tableRowCountIs(DB, 'nope', 0)).toBe(false);
    expect(sql.rowsIn(DB, 'nope')).toEqual([]);
  });

  it('survives an engine that throws', () => {
    const angry: QueryEngine = {
      exec: () => {
        throw new Error('the wasm is not loaded');
      },
    };
    expect(sql.query(angry, 'SELECT 1')).toBeNull();
    expect(sql.tableExists(angry, 'customers')).toBe(false);
  });

  it('quotes an identifier, so a table named after a keyword still works', () => {
    const keyworded = fakeDb({ order: [{ id: 1 }] });
    expect(sql.tableExists(keyworded, 'order')).toBe(true);
  });

  it('counts rows the statement changed', () => {
    expect(sql.changedRows(ok([], [], 3), 3)).toBe(true);
    expect(sql.changedRows(boom('constraint failed'), 0)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Equivalence
// ---------------------------------------------------------------------------

describe('comparing against a reference query', () => {
  const REFERENCE = 'SELECT country FROM customers WHERE cancelled_at IS NULL';
  const expected = ok(['country'], [['Spain'], ['Spain']]);
  const db = fakeDb({ customers: CUSTOMERS }, { [REFERENCE]: expected });

  const context = (result: QueryResult): SqlObjectiveContext => ({
    statement: 'whatever the learner typed',
    result,
    db,
  });

  it('accepts a different route to the same answer', () => {
    // The learner used a subquery, the author wrote a filter. Same rows, and
    // the objective has no business caring which.
    expect(sql.equivalentTo(context(ok(['country'], [['Spain'], ['Spain']])), REFERENCE)).toBe(
      true,
    );
  });

  it('rejects a different answer', () => {
    expect(sql.equivalentTo(context(ok(['country'], [['Spain']])), REFERENCE)).toBe(false);
    expect(sql.equivalentTo(context(boom('no such column')), REFERENCE)).toBe(false);
  });

  it('requires the same column names by default', () => {
    expect(sql.equivalentTo(context(ok(['nation'], [['Spain'], ['Spain']])), REFERENCE)).toBe(
      false,
    );
  });

  it('leaves the naming to the learner when asked to', () => {
    expect(
      sql.equivalentTo(context(ok(['nation'], [['Spain'], ['Spain']])), REFERENCE, {
        matchColumns: 'position',
      }),
    ).toBe(true);
  });

  it('ignores row order unless the goal is about order', () => {
    const ordered = 'SELECT company FROM customers ORDER BY company';
    const withOrder = fakeDb(
      { customers: CUSTOMERS },
      { [ordered]: ok(['company'], [['Ardent'], ['Beacon'], ['Cinder']]) },
    );
    const shuffled = ok(['company'], [['Cinder'], ['Ardent'], ['Beacon']]);
    const shuffledContext: SqlObjectiveContext = { statement: '', result: shuffled, db: withOrder };

    expect(sql.equivalentTo(shuffledContext, ordered)).toBe(true);
    expect(sql.equivalentTo(shuffledContext, ordered, { ordered: true })).toBe(false);
  });

  it('fails rather than passing when the reference itself is broken', () => {
    // An author typo must never silently mark every answer correct.
    expect(sql.equivalentTo(context(ok(['country'], [])), 'SELECT * FROM typo')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// The statement itself
// ---------------------------------------------------------------------------

describe('the one form-based helper', () => {
  it('normalises whitespace and the trailing semicolon', () => {
    expect(sql.normalizeStatement('  SELECT   *\n  FROM customers ; ')).toBe(
      'SELECT * FROM customers',
    );
  });

  it('finds a keyword, whatever the case and spacing', () => {
    expect(sql.usesKeyword('select * from a LEFT   JOIN b ON a.id = b.a_id', 'left join')).toBe(
      true,
    );
    expect(sql.usesKeyword('WITH recent AS (SELECT 1) SELECT * FROM recent', 'WITH')).toBe(true);
    expect(sql.usesKeyword('SELECT * FROM customers', 'GROUP BY')).toBe(false);
  });

  it('does not see a keyword inside a string or a comment', () => {
    // A company called "Join Ventures" is not a join, and a goal that thought
    // it was would be unpassable for anyone who filtered on that name.
    expect(sql.usesKeyword("SELECT * FROM c WHERE company = 'Join Ventures'", 'join')).toBe(false);
    expect(sql.usesKeyword('SELECT 1 -- a join would go here', 'join')).toBe(false);
    expect(sql.usesKeyword('SELECT 1 /* group by */', 'group by')).toBe(false);
  });

  it('matches a pattern against the tidied statement', () => {
    expect(sql.statementMatches('  SELECT    1;', /^SELECT 1$/)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// The generic lab types
// ---------------------------------------------------------------------------

/*
 * A lesson written against a database, using the same six-step shape. If this
 * file ever needs a cast or a widened type to compile, the generic is not
 * pulling its weight.
 */
const SQL_LESSON = defineSqlLesson({
  slug: 'your-first-query',
  title: 'Your first query',
  summary: 'Ask a table for everything it holds, and read what the database hands back to you.',
  minutes: 8,
  objectives: ['Run a query', 'Read a result'],
  read: [{ type: 'paragraph', text: 'A query is a question you write down.' }],
  commands: [{ command: 'SELECT * FROM customers', description: 'Every column, every row.' }],
  drills: [
    {
      id: 'select-all',
      prompt: 'Ask for every column of every customer.',
      answer: 'SELECT * FROM customers',
      accept: ['^SELECT \\* FROM customers;?$'],
      reject: ['SELECT customers'],
      explain: 'The star means every column.',
    },
  ],
  lab: {
    brief: 'Find out who has not cancelled.',
    objectives: [
      {
        id: 'still-here',
        text: 'List the companies that have not cancelled.',
        check: ({ result }) => sql.hasRow(result, { company: 'Ardent' }),
      },
      {
        id: 'left-alone',
        text: 'Leave the table as you found it.',
        check: ({ db }) => sql.tableRowCountIs(db, 'customers', 3),
      },
    ],
    solution: ['SELECT company FROM customers WHERE cancelled_at IS NULL'],
  },
  quiz: [
    {
      id: 'what-is-a-row',
      question: 'What does a row hold?',
      options: ['One record', 'One column'],
      answer: 0,
      explain: 'A row is one record.',
    },
  ],
  recap: {
    points: ['You asked a table a question', 'You read the answer'],
    homework: 'Open the sandbox again tomorrow and ask the same question of another table.',
  },
});

describe('a lesson whose lab runs against a database', () => {
  it('is validated by exactly the same rules', () => {
    const result = sqlLessonSchema.safeParse(SQL_LESSON);
    expect(result.success ? [] : result.error.issues.map((issue) => issue.message)).toEqual([]);
  });

  it('runs the same six steps', () => {
    expect(stepsFor(SQL_LESSON)).toEqual(['learn', 'commands', 'drill', 'lab', 'quiz', 'recap']);
  });

  it('rejects a working directory, which means nothing to a database', () => {
    const withCwd = { ...SQL_LESSON.lab, cwd: '/home/ash' };
    expect(sqlLabSchema.safeParse(SQL_LESSON.lab).success).toBe(true);
    expect(sqlLabSchema.safeParse(withCwd).success).toBe(false);
  });

  it('checks its objectives against a result and the database, not the query', () => {
    const context: SqlObjectiveContext = {
      statement: 'SELECT company FROM customers WHERE cancelled_at IS NULL',
      result: resultOf([{ company: 'Ardent' }, { company: 'Cinder' }]),
      db: DB,
    };
    expect(SQL_LESSON.lab?.objectives.map((objective) => objective.check(context))).toEqual([
      true,
      true,
    ]);
  });

  it('resolves into a course exactly as a shell lesson does', () => {
    const input: CourseInput<SqlObjectiveContext> = {
      slug: 'sql-from-zero',
      title: 'SQL from Zero',
      subtitle: 'Never written a query, to answering a real question.',
      level: 'beginner',
      description: 'A fixture course used only to prove a SQL lesson resolves like any other.',
      track: 'sql',
      chapters: [
        {
          slug: 'asking-a-question',
          title: 'Asking a database a question',
          goal: 'Get rows out of a table.',
          intro: 'A short introduction, long enough to satisfy the schema when it is checked.',
          lessons: [SQL_LESSON],
          test: {
            items: [
              {
                kind: 'command',
                id: 'count-them',
                prompt: 'Count the customers.',
                answer: 'SELECT COUNT(*) FROM customers',
                accept: ['^SELECT COUNT\\(\\*\\) FROM customers;?$'],
                reject: ['COUNT customers'],
                explain: 'COUNT(*) counts rows.',
              },
            ],
            lab: {
              brief: 'Count them yourself.',
              objectives: [
                {
                  id: 'counted',
                  text: 'Count the rows.',
                  check: ({ result }) => sql.answerIs(result, 3),
                },
              ],
              solution: ['SELECT COUNT(*) FROM customers'],
            },
          },
        },
      ],
    };

    const [resolved] = resolveCourses([input]);
    expect(resolved?.chapters[0]?.lessons[0]?.path).toBe(
      'sql-from-zero/asking-a-question/your-first-query',
    );
    expect(resolved?.track).toBe('sql');
    expect(resolved?.requires).toBeUndefined();
    // Derived search metadata follows the course, not the first course written.
    expect(resolved?.chapters[0]?.lessons[0]?.seo.keywords).toContain('sql for beginners');
  });
});

describe('a lesson whose lab runs against a shell', () => {
  it('still compiles and validates with no context named anywhere', () => {
    // The compatibility guarantee for nine authored chapters: the default type
    // parameter means a shell lesson never mentions one.
    const shellLesson = defineLesson({
      ...SQL_LESSON,
      lab: {
        brief: 'Look around.',
        objectives: [
          {
            id: 'moved',
            text: 'Go home.',
            check: ({ shell }) => shell.session.cwd === '/home/ash',
          },
        ],
        solution: ['cd ~'],
      },
    });
    expect(lessonSchema.safeParse(shellLesson).success).toBe(true);
  });
});
