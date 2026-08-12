/**
 * @linuxguide/curriculum — lesson content, its schema, and its validation.
 *
 * Content is data, not components. The app decides how a lesson looks; this
 * package decides what a lesson *is*, and CI proves every lesson is completable
 * before it can ship.
 */

export type {
  CommandReference,
  Drill,
  Lesson,
  LessonSeo,
  Objective,
  ObjectiveContext,
  Phase,
  ProseBlock,
  QuizQuestion,
  RichText,
  TerminalTask,
} from './types';

export { PHASES, getPhase } from './phases';

export {
  LESSONS,
  countLessons,
  getLesson,
  getLessonBySlug,
  getLessonsForPhase,
  getNextAvailableLesson,
  getNextLesson,
  getPreviousLesson,
  isUnlocked,
} from './registry';

export {
  drillSchema,
  lessonIdSchema,
  lessonSchema,
  phaseSchema,
  proseBlockSchema,
  quizQuestionSchema,
} from './schema';

export * as checks from './checks';

/**
 * Normalises a learner's typed answer before it is matched.
 *
 * Leading and trailing space is ignored, and runs of whitespace collapse to
 * one, so `ls   -la` and `ls -la` are the same answer. Nothing else is
 * changed — case is handled by the matcher, and punctuation matters.
 */
export function normalizeAnswer(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

/**
 * Whether a typed answer satisfies any of a drill's acceptance patterns.
 *
 * Matching is case-**sensitive**, because Linux is. `ls -a` and `ls -A` are
 * different commands, and a drill that accepted either would be teaching
 * something the learner has to unlearn the first time it matters.
 */
export function drillAccepts(drill: { accept: string[] }, input: string): boolean {
  const normalized = normalizeAnswer(input);
  if (normalized === '') return false;
  return drill.accept.some((pattern) => new RegExp(pattern).test(normalized));
}
