/**
 * The lesson registry.
 *
 * Lessons are imported explicitly rather than discovered from the filesystem so
 * that the bundle is statically analysable, tree-shakeable, and identical on
 * the server and in the browser. Adding a lesson means adding one import here.
 */

import { lesson as shellAndPrompt } from './lessons/00-survive/010-the-shell-and-the-prompt';
import { lesson as readingTheManual } from './lessons/00-survive/020-reading-the-manual';
import { lesson as findingYourWayAround } from './lessons/00-survive/030-finding-your-way-around';
import { lesson as whereThingsLive } from './lessons/00-survive/040-where-things-live';
import type { Lesson } from './types';

/** Every lesson, in curriculum order. */
export const LESSONS: readonly Lesson[] = [
  shellAndPrompt,
  readingTheManual,
  findingYourWayAround,
  whereThingsLive,
];

const BY_ID = new Map(LESSONS.map((lesson) => [lesson.id, lesson]));
const BY_SLUG = new Map(LESSONS.map((lesson) => [lesson.slug, lesson]));

export function getLesson(id: string): Lesson | undefined {
  return BY_ID.get(id);
}

export function getLessonBySlug(slug: string): Lesson | undefined {
  return BY_SLUG.get(slug);
}

export function getLessonsForPhase(phase: number): Lesson[] {
  return LESSONS.filter((lesson) => lesson.phase === phase);
}

/** The lesson after `id` in curriculum order, if there is one. */
export function getNextLesson(id: string): Lesson | undefined {
  const index = LESSONS.findIndex((lesson) => lesson.id === id);
  return index === -1 ? undefined : LESSONS[index + 1];
}

export function getPreviousLesson(id: string): Lesson | undefined {
  const index = LESSONS.findIndex((lesson) => lesson.id === id);
  return index <= 0 ? undefined : LESSONS[index - 1];
}

/**
 * Whether every prerequisite of `id` appears in `completed`.
 *
 * The app uses this to decide what to unlock; it deliberately does not consider
 * phase boundaries, so a learner who has met the stated prerequisites is never
 * blocked by an arbitrary gate.
 */
export function isUnlocked(id: string, completed: ReadonlySet<string>): boolean {
  const lesson = getLesson(id);
  if (!lesson) return false;
  return lesson.prerequisites.every((prerequisite) => completed.has(prerequisite));
}

/** The next lesson whose prerequisites are met and which is not yet done. */
export function getNextAvailableLesson(completed: ReadonlySet<string>): Lesson | undefined {
  return LESSONS.find((lesson) => !completed.has(lesson.id) && isUnlocked(lesson.id, completed));
}

export function countLessons(): number {
  return LESSONS.length;
}
