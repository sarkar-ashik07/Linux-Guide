/**
 * Content quality gates for courses that run against a database.
 *
 * The counterpart of the lab and teaching-order gates in `curriculum.test.ts`,
 * which execute against `createLabShell()` and therefore cannot say anything
 * about SQL. Everything here runs against real SQLite, so a lab that cannot be
 * finished, a drill whose model answer does not run, or a query naming a column
 * that does not exist all fail the build rather than reaching a learner.
 *
 * `@linuxguide/vsql` is a devDependency for exactly this. The curriculum's own
 * source never imports it — the engine satisfies an interface declared here,
 * and only the gates need the real thing.
 */

import { createLabDatabase, initVsql, type Database } from '@linuxguide/vsql';
import { beforeAll, describe, expect, it } from 'vitest';
import { ALL_CHAPTERS, ALL_LESSONS, ALL_MILESTONES, COURSES, getCourse } from '../src/registry';
import { usesKeyword } from '../src/sql-checks';
import type { Lab, Lesson, Objective, QueryResult, SqlObjectiveContext } from '../src/types';

beforeAll(async () => {
  await initVsql();
});

/** Courses whose labs run against a database. */
const sqlCourses = COURSES.filter((course) => course.environment === 'sql');

const inSqlCourse = (path: string): boolean =>
  getCourse(path.split('/')[0] ?? '')?.environment === 'sql';

const sqlLessons = ALL_LESSONS.filter((lesson) => inSqlCourse(lesson.path));

interface LabEntry {
  path: string;
  lab: Lab;
}

const sqlLabs: LabEntry[] = [
  ...sqlLessons
    .filter((lesson): lesson is Lesson & { lab: Lab } => lesson.lab !== undefined)
    .map((lesson) => ({ path: lesson.path, lab: lesson.lab })),
  ...ALL_CHAPTERS.filter((chapter) => inSqlCourse(chapter.path)).map((chapter) => ({
    path: chapter.test.path,
    lab: chapter.test.lab,
  })),
  ...ALL_MILESTONES.filter((milestone) => inSqlCourse(milestone.path)).map((milestone) => ({
    path: milestone.path,
    lab: milestone.lab,
  })),
];

/**
 * Every query a learner is ever required to type, with where it came from.
 *
 * Drill answers and lab solutions both, because both are model answers the
 * course asserts are correct. One that does not run is the SQL version of a
 * transcript written from memory.
 */
const requiredQueries: { where: string; sql: string; mayFail: boolean }[] = [
  ...sqlLessons.flatMap((lesson) => [
    ...lesson.drills.map((drill) => ({
      where: `${lesson.path}#${drill.id}`,
      sql: drill.answer,
      mayFail: false,
    })),
    ...(lesson.lab?.solution ?? []).map((sql) => ({
      where: `${lesson.path} lab`,
      sql,
      mayFail: lesson.lab?.solutionMayFail === true,
    })),
  ]),
  ...ALL_CHAPTERS.filter((chapter) => inSqlCourse(chapter.path)).flatMap((chapter) => [
    ...chapter.test.items
      .filter((item) => item.kind === 'command')
      .map((item) => ({
        where: `${chapter.test.path}#${item.id}`,
        sql: (item as { answer: string }).answer,
        mayFail: false,
      })),
    ...chapter.test.lab.solution.map((sql) => ({
      where: `${chapter.test.path} lab`,
      sql,
      mayFail: chapter.test.lab.solutionMayFail === true,
    })),
  ]),
];

/**
 * The objective's check, typed for a database.
 *
 * The registry is typed for shell lessons because that is the default context.
 * A course's `environment` is what decides which one its objectives were
 * written against, and everything in this file has already filtered on it.
 */
function sqlCheck(objective: Objective): (context: SqlObjectiveContext) => boolean {
  return objective.check as unknown as (context: SqlObjectiveContext) => boolean;
}

/** What an objective sees before the learner has run anything. */
const NOTHING_RUN: QueryResult = { columns: [], rows: [], changes: 0, error: null };

describe('sql labs', () => {
  it('has at least one, or this file is proving nothing', () => {
    expect(sqlLabs.length).toBeGreaterThan(0);
  });

  it.each(sqlLabs)('$path is completable by running its own solution', ({ lab }) => {
    const db = createLabDatabase();
    const satisfied = new Set<string>();

    for (const statement of lab.solution) {
      const result = db.exec(statement);
      for (const objective of lab.objectives) {
        if (satisfied.has(objective.id)) continue;
        if (sqlCheck(objective)({ statement: statement.trim(), result, db })) {
          satisfied.add(objective.id);
        }
      }
    }

    const unmet = lab.objectives
      .filter((objective) => !satisfied.has(objective.id))
      .map((objective) => objective.id);
    expect(unmet, 'solution left objectives unmet').toEqual([]);
  });

  it.each(sqlLabs)('$path has a solution where every statement succeeds', ({ lab }) => {
    // A solution that errors would teach the wrong thing. A lesson *about*
    // error messages is the one exception, and it has to declare itself.
    if (lab.solutionMayFail) return;

    const db = createLabDatabase();
    for (const statement of lab.solution) {
      expect(db.exec(statement).error, `"${statement}" failed`).toBeNull();
    }
  });

  it.each(sqlLabs)('$path has objectives that are not already met at the start', ({ lab }) => {
    const db = createLabDatabase();
    const alreadyMet = lab.objectives.filter((objective) =>
      sqlCheck(objective)({ statement: '', result: NOTHING_RUN, db }),
    );
    expect(alreadyMet.map((objective) => objective.id)).toEqual([]);
  });

  /*
   * A SQL lab may not carry a `cwd`. The schema rejects it, and this proves the
   * schema is actually reached — a lab that quietly held one would be stating
   * something untrue about where the learner starts.
   */
  it.each(sqlLabs)('$path does not claim a starting directory', ({ lab }) => {
    expect(lab.cwd).toBeUndefined();
  });
});

describe('sql exam labs', () => {
  /*
   * An exam's terminal stage shows one goal at a time and checks only that one,
   * so the goals have to be reachable **in the order they are written**. A
   * solution that happens to satisfy goal three before goal one passes the
   * general lab gate above and strands a learner following the same route.
   */
  const sqlExamLabs: LabEntry[] = [
    ...ALL_CHAPTERS.filter((chapter) => inSqlCourse(chapter.path)).map((chapter) => ({
      path: chapter.test.path,
      lab: chapter.test.lab,
    })),
    ...ALL_MILESTONES.filter((milestone) => inSqlCourse(milestone.path)).map((milestone) => ({
      path: milestone.path,
      lab: milestone.lab,
    })),
  ];

  it.each(sqlExamLabs)('$path can be worked through one goal at a time', ({ lab }) => {
    const db = createLabDatabase();

    let index = 0;
    for (const statement of lab.solution) {
      const objective = lab.objectives[index];
      if (!objective) break;

      const result = db.exec(statement);
      if (sqlCheck(objective)({ statement: statement.trim(), result, db })) index += 1;
    }

    const stuckAt = lab.objectives[index];
    expect(
      stuckAt ? `stuck on goal ${(index + 1).toString()}: ${stuckAt.text}` : 'all goals reached',
    ).toBe('all goals reached');
  });

  /*
   * The database equivalent of a shell milestone starting in an unfamiliar
   * directory.
   *
   * `sqlLabSchema` rejects `cwd` outright, because a database has no working
   * directory and a lab that carried one would be stating something untrue. The
   * rule behind that field still applies: a milestone should feel like arriving
   * somewhere new, not like a longer chapter test. Here that means at least one
   * table no lab in any covered chapter ever queried.
   *
   * Without this, a SQL milestone would be the one exam in the course with no
   * gate on where it starts.
   */
  it.each(ALL_MILESTONES.filter((milestone) => inSqlCourse(milestone.path)))(
    '$path queries a table the covered chapters never used',
    (milestone) => {
      const covered = ALL_CHAPTERS.filter((chapter) => milestone.covers.includes(chapter.path));
      const seen = new Set(
        covered.flatMap((chapter) => [
          ...chapter.lessons.flatMap((lesson) => tablesIn(lesson.lab?.solution ?? [])),
          ...tablesIn(chapter.test.lab.solution),
        ]),
      );

      const fresh = tablesIn(milestone.lab.solution).filter((table) => !seen.has(table));
      expect(fresh.join(', '), 'every table here was already used in a covered chapter').not.toBe(
        '',
      );
    },
  );
});

/** The tables a set of statements reads from, lowercased. */
function tablesIn(statements: readonly string[]): string[] {
  return statements.flatMap((statement) =>
    [...statement.matchAll(/\bFROM\s+([A-Za-z_][A-Za-z0-9_]*)/gi)].map((match) =>
      (match[1] ?? '').toLowerCase(),
    ),
  );
}

describe('sql model answers', () => {
  it('has queries to check', () => {
    expect(requiredQueries.length).toBeGreaterThan(0);
  });

  /*
   * The strongest gate in this file.
   *
   * A drill answer that does not run is the SQL equivalent of a transcript
   * written from memory: CI is green, and the learner types the model answer
   * and gets an error. Running every one also covers the plan's rule that no
   * query may name a table or column that does not exist, because SQLite
   * refuses both.
   */
  it('runs every drill answer and lab solution against the real database', () => {
    const db = createLabDatabase();
    const broken: string[] = [];

    for (const { where, sql, mayFail } of requiredQueries) {
      if (mayFail) continue;
      const error = db.exec(sql).error;
      if (error !== null) broken.push(`  ${where}: ${error}  <- ${sql}`);
    }

    expect(broken.join('\n'), 'model answers the database refused').toBe('');
  });
});

/**
 * Every keyword the course is allowed to introduce, longest first.
 *
 * A fixed vocabulary rather than anything parsed out of the query, so a new
 * keyword has to be added here deliberately. Longest first because `ORDER BY`
 * contains `BY`, and the two-word form is the one a lesson introduces.
 */
const WATCHED_KEYWORDS = [
  'GROUP BY',
  'ORDER BY',
  'LEFT JOIN',
  'INNER JOIN',
  'CROSS JOIN',
  'FULL OUTER JOIN',
  'UNION ALL',
  'NOT EXISTS',
  'IS NULL',
  'IS NOT NULL',
  'INSERT',
  'UPDATE',
  'DELETE',
  'CREATE TABLE',
  'HAVING',
  'DISTINCT',
  'BETWEEN',
  'EXISTS',
  'SELECT',
  'UNION',
  'WHERE',
  'AND',
  'OR',
  'NOT',
  'LIMIT',
  'OFFSET',
  'JOIN',
  'FROM',
  'CASE',
  'CAST',
  'WHEN',
  'WITH',
  'OVER',
  'DESC',
  'ASC',
  'LIKE',
  'AS',
  'IN',
  'ON',
];

describe('sql teaching order', () => {
  /*
   * The SQL counterpart of the gate that caught `cat` shipping used-but-never
   * -taught for four lessons.
   *
   * `usesKeyword` strips string literals first, so a company name containing
   * the word "as" cannot be mistaken for an alias.
   */
  it('never requires a keyword before a lesson has introduced it', () => {
    const offences: string[] = [];

    for (const course of sqlCourses) {
      const taught = new Set<string>();

      const requires = (where: string, sql: string) => {
        for (const keyword of WATCHED_KEYWORDS) {
          if (taught.has(keyword)) continue;
          if (usesKeyword(sql, keyword)) {
            offences.push(`  ${where}: "${keyword}" is required before any lesson introduces it`);
          }
        }
      };

      for (const chapter of course.chapters) {
        for (const lesson of chapter.lessons) {
          // The syntax step comes before the drill step, so a lesson may drill
          // what it has just introduced.
          for (const reference of lesson.commands) {
            for (const keyword of WATCHED_KEYWORDS) {
              if (usesKeyword(reference.command, keyword)) taught.add(keyword);
            }
          }

          for (const drill of lesson.drills) requires(`${lesson.path}#${drill.id}`, drill.answer);
          for (const sql of lesson.lab?.solution ?? []) requires(`${lesson.path} lab`, sql);
        }

        for (const item of chapter.test.items) {
          if (item.kind === 'command') requires(`${chapter.test.path}#${item.id}`, item.answer);
        }
        for (const sql of chapter.test.lab.solution) requires(`${chapter.test.path} lab`, sql);
      }
    }

    expect(offences.join('\n'), 'keywords required before they are taught').toBe('');
  });
});

describe('sql lesson prose', () => {
  /*
   * Every result table printed in a lesson has to be one the database actually
   * returns. This does not replay them — a prose table has no query attached to
   * it — but it does catch the cheaper mistake of a lesson showing a table with
   * no columns, or rows of a different width from its headings.
   */
  it.each(sqlLessons)('$path shows tables whose rows match their headings', (lesson) => {
    for (const block of lesson.read) {
      if (block.type !== 'table') continue;
      expect(block.headers.length, `${lesson.path}: table with no headings`).toBeGreaterThan(0);
      for (const row of block.rows) {
        expect(row.length, `${lesson.path}: row does not match its headings`).toBe(
          block.headers.length,
        );
      }
    }
  });
});

describe('the engine the course is taught on', () => {
  let db: Database;
  beforeAll(() => {
    db = createLabDatabase();
  });

  /*
   * Chapter 1 tells the learner which database they are using, and Chapter 10
   * is built on the differences between it and the others. If the engine ever
   * changes underneath, those lessons start lying.
   */
  it('is SQLite', () => {
    expect(db.exec('SELECT sqlite_version()').error).toBeNull();
  });
});
