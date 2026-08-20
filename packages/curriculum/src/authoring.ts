/**
 * The authoring surface.
 *
 * These are the only functions a content author needs — three for a course with
 * a shell, three for a course with a database. They are identity functions with
 * types attached, which buys two things: the editor completes and checks a
 * lesson as you type it, and a mistake is reported at the property that is
 * wrong rather than at the whole file.
 *
 * Writing content should look like this and nothing more:
 *
 * ```ts
 * // courses/linux-basics/chapter-01-getting-started/03-reading-the-prompt.ts
 * import { defineLesson } from '../../../authoring';
 *
 * export default defineLesson({
 *   slug: 'reading-the-prompt',
 *   title: 'Reading the prompt',
 *   ...
 * });
 * ```
 *
 * No id to invent, no number to keep in order, no registry to update beyond
 * adding the import to the chapter's own `index.ts`.
 */

import type { PythonLessonInput, PythonObjectiveContext } from './python-types';
import type {
  ChapterInput,
  ChapterTestInput,
  CourseInput,
  LessonInput,
  SqlObjectiveContext,
} from './types';

export function defineLesson(lesson: LessonInput): LessonInput {
  return lesson;
}

export function defineChapter(chapter: ChapterInput): ChapterInput {
  return chapter;
}

export function defineCourse(course: CourseInput): CourseInput {
  return course;
}

/*
 * The same three, for a course whose labs run against a database.
 *
 * They exist so a SQL lesson never has to spell out `LessonInput<...>` — the
 * helper carries the context, and `({ result, db }) => …` completes in the
 * editor exactly as `({ shell }) => …` does. Everything else about writing a
 * lesson is identical, which is deliberate: the six steps, the voice rules and
 * every gate apply unchanged.
 */

export type SqlLessonInput = LessonInput<SqlObjectiveContext>;
export type SqlChapterInput = ChapterInput<SqlObjectiveContext>;
export type SqlCourseInput = CourseInput<SqlObjectiveContext>;
export type SqlChapterTestInput = ChapterTestInput<SqlObjectiveContext>;

export function defineSqlLesson(lesson: SqlLessonInput): SqlLessonInput {
  return lesson;
}

export function defineSqlChapter(chapter: SqlChapterInput): SqlChapterInput {
  return chapter;
}

export function defineSqlCourse(course: SqlCourseInput): SqlCourseInput {
  return course;
}

/* ------------------------------------------------------------------------- *
 * Python
 * ------------------------------------------------------------------------- */

/**
 * The Python course, whose lesson is an authored array of blocks rather than
 * six fixed steps.
 *
 * This is the one place a course changes the shape of a lesson, and the reasons
 * are argued in `docs/curriculum/python/teaching-model.md`. Everything above
 * the lesson — course, chapter, test, milestone — is unchanged, so the same
 * navigation, gating and exam code serves all three courses.
 */
export type PythonChapterInput = ChapterInput<PythonObjectiveContext>;
export type PythonCourseInput = CourseInput<PythonObjectiveContext>;
export type PythonChapterTestInput = ChapterTestInput<PythonObjectiveContext>;

export function definePythonLesson(lesson: PythonLessonInput): PythonLessonInput {
  return lesson;
}

export function definePythonChapter(chapter: PythonChapterInput): PythonChapterInput {
  return chapter;
}

export function definePythonCourse(course: PythonCourseInput): PythonCourseInput {
  return course;
}
