/**
 * What is open, what is locked, and why.
 *
 * The Python equivalent of `navigation.ts`, and it obeys the same rule as the
 * original: **the rules live here, never in a component.** A lock condition
 * duplicated in a page is a lock condition that drifts, and the sidebar and the
 * lesson route would eventually disagree about the same lesson.
 *
 * The rules, from CLAUDE.md, unchanged for this course:
 *
 * 1. The first lesson of a chapter is open.
 * 2. Lessons unlock **one at a time**, in order.
 * 3. The chapter test opens once every lesson in that chapter is finished.
 * 4. A later chapter needs the previous chapter's test passed.
 *
 * Locked items stay **visible**, with a plain-language reason. Never hide them.
 */

import { PYTHON_CHAPTERS } from './courses/python-from-zero';
import type { PythonChapterInput, PythonLessonInput } from './python-types';

export const PYTHON_COURSE_SLUG = 'python-from-zero';

/** `python-from-zero/<chapter>/<lesson>`. Derived, never authored. */
export function pythonLessonPath(chapterSlug: string, lessonSlug: string): string {
  return `${PYTHON_COURSE_SLUG}/${chapterSlug}/${lessonSlug}`;
}

/**
 * `python-from-zero/<chapter>/test`.
 *
 * A test result is keyed by **the test's own path**, never the chapter's.
 * Recording against the chapter path writes to a key nothing reads, so passing
 * a test would unlock nothing. That shipped once in this repo already.
 */
export function pythonTestPath(chapterSlug: string): string {
  return `${PYTHON_COURSE_SLUG}/${chapterSlug}/test`;
}

/** The little this module needs to know about a learner. */
export interface PythonProgressLookup {
  isLessonComplete: (path: string) => boolean;
  isTestPassed: (path: string) => boolean;
}

export type PythonStatus = 'locked' | 'available' | 'in-progress' | 'complete';

export interface PythonLessonNode {
  lesson: PythonLessonInput;
  /** 1-based position in its chapter. */
  number: number;
  path: string;
  status: PythonStatus;
  /** Present only when locked. Written to the learner, in plain words. */
  lockedReason?: string;
}

export interface PythonTestNode {
  path: string;
  status: PythonStatus;
  questionCount: number;
  lockedReason?: string;
}

export interface PythonChapterNode {
  chapter: PythonChapterInput;
  number: number;
  lessons: PythonLessonNode[];
  test: PythonTestNode;
  status: PythonStatus;
  lockedReason?: string;
  lessonsComplete: number;
}

/**
 * The whole course with its lock states resolved.
 *
 * Pure: hand it a lookup and it tells you the shape. That is what lets the
 * rules be tested without a browser, a store, or a rendered component.
 */
export function buildPythonOutline(lookup: PythonProgressLookup): PythonChapterNode[] {
  const nodes: PythonChapterNode[] = [];

  PYTHON_CHAPTERS.forEach((chapter, chapterIndex) => {
    const previous = PYTHON_CHAPTERS[chapterIndex - 1];
    const previousTestPassed =
      previous === undefined || lookup.isTestPassed(pythonTestPath(previous.slug));

    const chapterLocked = !previousTestPassed;
    /*
     * Named, never numbered.
     *
     * This said "Pass the Chapter 1 test first." — which breaks the rule the
     * lesson branch below states in its own comment, in the same function. A
     * learner reading a sidebar of titles has to count rows to work out which
     * chapter 1 is, and the number they are being given is the one piece of
     * information already on the screen next to the thing they cannot open.
     *
     * The wording matches the other two courses for the same reason: "to open
     * this" says what passing it achieves, where "first" only says there is an
     * order.
     */
    const chapterLockedReason = previous
      ? `Pass the "${previous.title}" test to open this.`
      : undefined;

    const lessons: PythonLessonNode[] = chapter.lessons.map((lesson, lessonIndex) => {
      const path = pythonLessonPath(chapter.slug, lesson.slug);
      const complete = lookup.isLessonComplete(path);

      /*
       * **Every** earlier lesson, not just the one immediately before.
       *
       * Checking only the previous lesson looks equivalent and is not: a
       * learner whose stored progress has lesson 3 complete and lesson 2 not
       * would find lesson 4 open. Storage is editable by anyone who opens dev
       * tools, and a partial record can also come from a failed write, so the
       * rule has to hold on the data rather than trust the order it arrived in.
       */
      const previousDone = chapter.lessons
        .slice(0, lessonIndex)
        .every((earlier) => lookup.isLessonComplete(pythonLessonPath(chapter.slug, earlier.slug)));

      if (chapterLocked) {
        return {
          lesson,
          number: lessonIndex + 1,
          path,
          status: 'locked',
          lockedReason: chapterLockedReason ?? 'This chapter is not open yet.',
        };
      }
      if (complete) {
        return { lesson, number: lessonIndex + 1, path, status: 'complete' };
      }
      if (previousDone) {
        return { lesson, number: lessonIndex + 1, path, status: 'available' };
      }
      /*
       * The **last** outstanding lesson before this one, not the first.
       *
       * This took the first, and on a fresh chapter that made every locked row
       * say the same sentence: six lessons all reading "Finish "Making the
       * computer speak" to open this." True, and useless — a learner scanning
       * the list learns nothing about the order they are in.
       *
       * Taking the last one instead gives each row the lesson directly before
       * it, so the list reads as a chain and matches the other two courses.
       * Searching backwards rather than using the index also keeps it honest
       * when a stored record has a gap: with lesson 3 complete and lesson 2
       * not, lesson 4 names lesson 2, because naming lesson 3 would send a
       * learner somewhere they have already been.
       */
      let blocker: PythonLessonInput | undefined;
      for (let earlier = lessonIndex - 1; earlier >= 0; earlier -= 1) {
        const candidate = chapter.lessons[earlier];
        if (!candidate) continue;
        if (!lookup.isLessonComplete(pythonLessonPath(chapter.slug, candidate.slug))) {
          blocker = candidate;
          break;
        }
      }

      return {
        lesson,
        number: lessonIndex + 1,
        path,
        status: 'locked',
        // Named rather than numbered: "finish lesson 2" means nothing to
        // someone looking at a list of titles.
        lockedReason: blocker
          ? `Finish "${blocker.title}" to open this.`
          : 'This lesson is not open yet.',
      };
    });

    const lessonsComplete = lessons.filter((node) => node.status === 'complete').length;
    const everyLessonDone = lessonsComplete === lessons.length;
    const testPath = pythonTestPath(chapter.slug);
    const testPassed = lookup.isTestPassed(testPath);

    const test: PythonTestNode = chapterLocked
      ? {
          path: testPath,
          status: 'locked',
          questionCount: chapter.test.questions.length,
          lockedReason: chapterLockedReason ?? 'This chapter is not open yet.',
        }
      : testPassed
        ? { path: testPath, status: 'complete', questionCount: chapter.test.questions.length }
        : everyLessonDone
          ? { path: testPath, status: 'available', questionCount: chapter.test.questions.length }
          : {
              path: testPath,
              status: 'locked',
              questionCount: chapter.test.questions.length,
              lockedReason: 'Finish every lesson in this chapter to open the test.',
            };

    nodes.push({
      chapter,
      number: chapterIndex + 1,
      lessons,
      test,
      lessonsComplete,
      status: chapterLocked
        ? 'locked'
        : testPassed
          ? 'complete'
          : lessonsComplete > 0
            ? 'in-progress'
            : 'available',
      ...(chapterLocked && chapterLockedReason ? { lockedReason: chapterLockedReason } : {}),
    });
  });

  return nodes;
}

/** One lesson's node, or undefined when the slugs name nothing. */
export function pythonLessonNode(
  lookup: PythonProgressLookup,
  chapterSlug: string,
  lessonSlug: string,
): PythonLessonNode | undefined {
  for (const chapter of buildPythonOutline(lookup)) {
    if (chapter.chapter.slug !== chapterSlug) continue;
    return chapter.lessons.find((node) => node.lesson.slug === lessonSlug);
  }
  return undefined;
}

/** The next thing to do, or undefined when the course is finished. */
export function nextPythonThing(
  lookup: PythonProgressLookup,
): { label: string; href: string } | undefined {
  for (const chapter of buildPythonOutline(lookup)) {
    for (const lesson of chapter.lessons) {
      if (lesson.status === 'available') {
        return {
          label: lesson.lesson.title,
          href: `/learning/${lesson.path}`,
        };
      }
    }
    if (chapter.test.status === 'available') {
      return {
        label: `${chapter.chapter.title} — test`,
        href: `/learning/${chapter.test.path}`,
      };
    }
  }
  return undefined;
}
