/**
 * @linuxguide/curriculum — the programme, its shape, and its rules.
 *
 * Content is data, not components. The app decides how a lesson looks; this
 * package decides what a lesson *is*, which order things unlock in, and proves
 * in CI that every lesson can actually be completed before it ships.
 */

import type { LessonStep } from './types';

export type {
  Chapter,
  ChapterInput,
  ChapterTest,
  ChapterTestInput,
  CommandReference,
  ContentPath,
  Course,
  CourseInput,
  CourseLevel,
  Drill,
  Lab,
  Lesson,
  LessonEnvironment,
  LessonInput,
  LessonSeo,
  LessonStep,
  Milestone,
  MilestoneInput,
  Objective,
  ObjectiveContext,
  ProseBlock,
  QueryEngine,
  QueryResult,
  QuizQuestion,
  Recap,
  RichText,
  SqlObjectiveContext,
  TestItem,
  TrackId,
} from './types';

export {
  LESSON_STEPS,
  LESSON_STEP_HINTS,
  LESSON_STEP_LABELS,
  stepHintsFor,
  stepLabelsFor,
} from './types';

export {
  defineChapter,
  defineCourse,
  defineLesson,
  defineSqlChapter,
  defineSqlCourse,
  defineSqlLesson,
} from './authoring';

export type {
  SqlChapterInput,
  SqlChapterTestInput,
  SqlCourseInput,
  SqlLessonInput,
} from './authoring';

export {
  ALL_CHAPTERS,
  ALL_LESSONS,
  ALL_MILESTONES,
  ALL_TESTS,
  COURSES,
  getChapter,
  getChapterByPath,
  getChapterOf,
  getCourse,
  getCourseOf,
  getLesson,
  getLessonByPath,
  getMilestone,
  getMilestoneByPath,
} from './registry';

export type {
  ChapterNode,
  CourseNode,
  LessonNode,
  MilestoneNode,
  NextUp,
  ProgressLookup,
  Status,
  TestNode,
} from './navigation';

export {
  areLessonsComplete,
  buildCourseNode,
  buildOutline,
  findNextUp,
  isChapterCleared,
  isChapterComplete,
  isCourseComplete,
  isMilestonePassed,
  nextChapterIn,
  nextLessonIn,
  previousLessonIn,
} from './navigation';

export {
  MAX_SENTENCE_WORDS,
  bannedWordsIn,
  chapterSchema,
  chapterTestSchema,
  courseSchema,
  drillSchema,
  labSchema,
  lessonSchema,
  longSentences,
  milestoneSchema,
  proseBlockSchema,
  quizQuestionSchema,
  sqlChapterSchema,
  sqlChapterTestSchema,
  sqlCourseSchema,
  sqlLabSchema,
  sqlLessonSchema,
  sqlMilestoneSchema,
} from './schema';

export * as checks from './checks';
export * as sqlChecks from './sql-checks';
export type { QueryRow } from './sql-checks';

/**
 * The steps a given lesson actually has.
 *
 * Not every lesson needs every step: a concept lesson has nothing to type, and
 * not every lesson deserves a sandbox. The runner walks this list rather than
 * {@link LESSON_STEPS}, so an empty step is never shown as an empty screen.
 */
export function stepsFor(lesson: {
  commands: unknown[];
  drills: unknown[];
  lab?: unknown;
  quiz: unknown[];
}): LessonStep[] {
  const steps: LessonStep[] = ['learn'];
  if (lesson.commands.length > 0) steps.push('commands');
  if (lesson.drills.length > 0) steps.push('drill');
  if (lesson.lab) steps.push('lab');
  if (lesson.quiz.length > 0) steps.push('quiz');
  steps.push('recap');
  return steps;
}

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

/* ------------------------------------------------------------------------- *
 * Python
 * ------------------------------------------------------------------------- */

export type {
  CheckpointBlock,
  DrillBlock,
  ExampleBlock,
  FixBlock,
  LabBlock,
  LessonWeight,
  PredictBlock,
  PyErrorInfo,
  PyObject,
  PyOpaque,
  PyValue,
  PythonBlock,
  PythonBlockKind,
  PythonChapterInput,
  PythonChapterTestInput,
  PythonFileView,
  PythonLesson,
  PythonLessonInput,
  PythonObjectiveContext,
  QuizBlock,
  ReadBlock,
  ReferenceBlock,
  RecapBlock,
  TraceBlock,
  TraceStep,
} from './python-types';

export { LESSON_WEIGHTS, WEIGHT_MINUTES } from './python-types';

export {
  PYTHON_CHAPTERS,
  PYTHON_LESSONS,
  getPythonChapter,
  getPythonLesson,
} from './courses/python-from-zero';

export {
  PYTHON_COURSE_SLUG,
  buildPythonOutline,
  nextPythonThing,
  pythonLessonNode,
  pythonLessonPath,
  pythonTestPath,
} from './python-navigation';
export type {
  PythonChapterNode,
  PythonLessonNode,
  PythonProgressLookup,
  PythonStatus,
  PythonTestNode,
} from './python-navigation';
