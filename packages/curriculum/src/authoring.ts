/**
 * The authoring surface.
 *
 * These are the only three functions a content author needs. They are identity
 * functions with types attached, which buys two things: the editor completes
 * and checks a lesson as you type it, and a mistake is reported at the property
 * that is wrong rather than at the whole file.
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

import type { ChapterInput, CourseInput, LessonInput } from './types';

export function defineLesson(lesson: LessonInput): LessonInput {
  return lesson;
}

export function defineChapter(chapter: ChapterInput): ChapterInput {
  return chapter;
}

export function defineCourse(course: CourseInput): CourseInput {
  return course;
}
