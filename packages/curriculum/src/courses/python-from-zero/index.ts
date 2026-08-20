/**
 * Course — Python from Zero.
 *
 * Never written a line of code → can design, build, test and ship a real Python
 * program, and explain every choice in it.
 *
 * It sits on its own **track**, so it requires nothing. Someone who wants only
 * Python never has to open a terminal.
 *
 * **Complete as content, and deliberately not in `COURSE_INPUTS` yet.**
 *
 * Chapter 1 is finished: four lessons and a test, every example and traceback
 * replayed against real CPython by `tests/python-content.test.ts`. What is
 * missing is not content, it is the app. `COURSE_INPUTS` is typed against the
 * six-step lesson, and a Python lesson is an authored block array; the registry
 * can only carry this course once `apps/web` can render the blocks. Registering
 * it before then would put a route in the navigation that renders nothing.
 *
 * Until then this file is what the registration gate reads, so a lesson written
 * but never added to its chapter still fails the build. That guarantee is the
 * whole reason the gate exists, and it should not lapse while the course waits
 * on the web layer.
 *
 * The programme is planned in `docs/curriculum/python/roadmap.md`. Its lesson
 * shape is not the six steps the other courses use — see
 * `docs/curriculum/python/teaching-model.md` before writing any of it.
 */

import type { PythonChapterInput, PythonLessonInput } from '../../python-types';
import chapterOne, { LESSONS as chapterOneLessons } from './chapter-01-your-first-program';
import chapterTwo, { LESSONS as chapterTwoLessons } from './chapter-02-names-and-values';
import chapterThree, { LESSONS as chapterThreeLessons } from './chapter-03-text';

/**
 * Every **finished** chapter, in the order a learner meets them.
 *
 * A chapter joins this list when it has a test, because a chapter without one
 * is a dead end: the learner reaches the last lesson and nothing opens. What is
 * written of the next chapter lives in {@link PYTHON_LESSONS} until then.
 */
export const PYTHON_CHAPTERS = [chapterOne, chapterTwo, chapterThree];

/**
 * Every Python lesson written so far, finished chapter or not.
 *
 * Two separate lists, and the difference matters. This one is what the gates
 * read, so a half-written chapter is still held to every rule — schema, real
 * output, working solutions, hint ladders. Only the navigation reads
 * {@link PYTHON_CHAPTERS}, so an unfinished chapter is validated without being
 * shown.
 */
export const PYTHON_LESSONS = [...chapterOneLessons, ...chapterTwoLessons, ...chapterThreeLessons];

export default {
  slug: 'python-from-zero',
  title: 'Python from Zero',
  subtitle: 'Start from zero. Finish able to build, test and ship a real Python program.',
  level: 'beginner',
  track: 'python',
  environment: 'python',
  chapters: PYTHON_CHAPTERS,
};

/** One chapter of the Python course, by slug. */
export function getPythonChapter(slug: string): PythonChapterInput | undefined {
  return PYTHON_CHAPTERS.find((chapter) => chapter.slug === slug);
}

/**
 * One lesson, with the position it sits at.
 *
 * `number` and the neighbours come from array order, never from anything typed
 * in a lesson file. That is the same rule the other two courses follow.
 */
export function getPythonLesson(
  chapterSlug: string,
  lessonSlug: string,
):
  | {
      lesson: PythonLessonInput;
      chapter: PythonChapterInput;
      number: number;
      previous: PythonLessonInput | undefined;
      next: PythonLessonInput | undefined;
    }
  | undefined {
  const chapter = getPythonChapter(chapterSlug);
  if (!chapter) return undefined;

  const index = chapter.lessons.findIndex((lesson) => lesson.slug === lessonSlug);
  if (index === -1) return undefined;

  return {
    lesson: chapter.lessons[index]!,
    chapter,
    number: index + 1,
    previous: chapter.lessons[index - 1],
    next: chapter.lessons[index + 1],
  };
}
