/**
 * The progression rules.
 *
 * Unlocking is the one piece of logic a learner can be permanently trapped by:
 * a lesson that never opens is a dead end with no error message and no way to
 * report it. So it is tested against a synthetic two-course programme rather
 * than the real content, which lets the tests cover states the real programme
 * does not have yet — a second course, a half-finished chapter, a passed test.
 */

import { describe, expect, it } from 'vitest';
import {
  buildOutline,
  findNextUp,
  isChapterComplete,
  nextLessonIn,
  previousLessonIn,
  type ProgressLookup,
} from '../src/navigation';
import { resolveCourses } from '../src/resolve';
import type { ChapterInput, CourseInput, LessonInput } from '../src/types';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function lesson(slug: string): LessonInput {
  return {
    slug,
    title: slug,
    summary: 'A fixture lesson used only to exercise the progression rules in tests.',
    minutes: 5,
    objectives: ['do a thing'],
    read: [{ type: 'paragraph', text: 'text' }],
    commands: [],
    drills: [],
    quiz: [{ id: 'q', question: 'q?', options: ['a', 'b'], answer: 0, explain: 'because' }],
    recap: { points: ['one', 'two'], homework: 'Do the same thing again on your own machine now.' },
  };
}

function chapter(slug: string, lessonSlugs: string[]): ChapterInput {
  return {
    slug,
    title: slug,
    goal: 'goal',
    intro: 'An introduction long enough to satisfy the schema when it is checked.',
    lessons: lessonSlugs.map(lesson),
    test: {
      items: [
        { kind: 'quiz', id: 't1', question: 'q?', options: ['a', 'b'], answer: 0, explain: 'x' },
      ],
    },
  };
}

const INPUTS: CourseInput[] = [
  {
    slug: 'course-one',
    title: 'Course One',
    subtitle: 'first',
    level: 'beginner',
    description: 'first course',
    chapters: [chapter('ch-a', ['l1', 'l2']), chapter('ch-b', ['l3'])],
  },
  {
    slug: 'course-two',
    title: 'Course Two',
    subtitle: 'second',
    level: 'intermediate',
    description: 'second course',
    chapters: [chapter('ch-c', ['l4'])],
  },
];

const COURSES = resolveCourses(INPUTS);

/** A progress lookup backed by two plain sets. */
function progressWith(completedLessons: string[] = [], passedTests: string[] = []): ProgressLookup {
  const lessons = new Set(completedLessons);
  const tests = new Set(passedTests);
  return {
    isLessonComplete: (path) => lessons.has(path),
    isLessonStarted: () => false,
    isTestPassed: (path) => tests.has(path),
  };
}

const A1 = 'course-one/ch-a/l1';
const A2 = 'course-one/ch-a/l2';
const B1 = 'course-one/ch-b/l3';
const C1 = 'course-two/ch-c/l4';
const TEST_A = 'course-one/ch-a/test';
const TEST_B = 'course-one/ch-b/test';

function outline(progress: ProgressLookup) {
  const nodes = buildOutline(COURSES, progress);
  return {
    lesson: (path: string) =>
      nodes
        .flatMap((course) => course.chapters)
        .flatMap((chapterNode) => chapterNode.lessons)
        .find((node) => node.lesson.path === path),
    chapter: (path: string) =>
      nodes.flatMap((course) => course.chapters).find((node) => node.chapter.path === path),
    course: (slug: string) => nodes.find((node) => node.course.slug === slug),
  };
}

// ---------------------------------------------------------------------------

describe('a learner who has done nothing', () => {
  const view = outline(progressWith());

  it('opens the first lesson of the first chapter', () => {
    expect(view.lesson(A1)?.status).toBe('available');
  });

  it('locks the second lesson', () => {
    expect(view.lesson(A2)?.status).toBe('locked');
  });

  it('locks the second chapter', () => {
    expect(view.chapter('course-one/ch-b')?.status).toBe('locked');
  });

  it('locks the second course', () => {
    expect(view.course('course-two')?.status).toBe('locked');
  });

  it('locks the first chapter test', () => {
    expect(view.chapter('course-one/ch-a')?.test.status).toBe('locked');
  });

  it('explains every lock in plain words', () => {
    expect(view.lesson(A2)?.lockedReason).toMatch(/Finish/);
    expect(view.chapter('course-one/ch-b')?.lockedReason).toMatch(/Pass the/);
    expect(view.chapter('course-one/ch-a')?.test.lockedReason).toMatch(/Finish every lesson/);
  });

  it('points them at the first lesson', () => {
    const next = findNextUp(COURSES, progressWith());
    expect(next.kind).toBe('lesson');
    expect(next.kind === 'lesson' && next.lesson.path).toBe(A1);
  });
});

describe('lessons unlock one at a time', () => {
  it('opens lesson two only once lesson one is finished', () => {
    const view = outline(progressWith([A1]));
    expect(view.lesson(A2)?.status).toBe('available');
  });

  it('shows a half-finished lesson as in progress', () => {
    const started: ProgressLookup = {
      isLessonComplete: () => false,
      isLessonStarted: (path) => path === A1,
      isTestPassed: () => false,
    };
    expect(outline(started).lesson(A1)?.status).toBe('in-progress');
  });

  it('never opens a later lesson by skipping one', () => {
    // Completing lesson two without lesson one should not happen, but if saved
    // progress is edited by hand it must not cascade into an open chapter.
    const view = outline(progressWith([A2]));
    expect(view.chapter('course-one/ch-a')?.test.status).toBe('locked');
  });
});

describe('the chapter test gates the next chapter', () => {
  it('opens the test once every lesson in the chapter is done', () => {
    const view = outline(progressWith([A1, A2]));
    expect(view.chapter('course-one/ch-a')?.test.status).toBe('available');
  });

  it('keeps the next chapter locked while the test is unpassed', () => {
    const view = outline(progressWith([A1, A2]));
    expect(view.chapter('course-one/ch-b')?.status).toBe('locked');
  });

  it('sends the learner to the test when the lessons run out', () => {
    const next = findNextUp(COURSES, progressWith([A1, A2]));
    expect(next.kind).toBe('test');
  });

  it('opens the next chapter once the test is passed', () => {
    const view = outline(progressWith([A1, A2], [TEST_A]));
    expect(view.chapter('course-one/ch-b')?.status).toBe('available');
    expect(view.lesson(B1)?.status).toBe('available');
  });

  it('treats a chapter as complete only when its test is passed', () => {
    const chapterA = COURSES[0]!.chapters[0]!;
    expect(isChapterComplete(chapterA, progressWith([A1, A2]))).toBe(false);
    expect(isChapterComplete(chapterA, progressWith([A1, A2], [TEST_A]))).toBe(true);
  });
});

describe('the course gate', () => {
  const finishedCourseOne = progressWith([A1, A2, B1], [TEST_A, TEST_B]);

  it('keeps course two locked until course one is fully finished', () => {
    expect(outline(progressWith([A1, A2, B1], [TEST_A])).course('course-two')?.status).toBe(
      'locked',
    );
  });

  it('opens course two once every chapter of course one is passed', () => {
    const view = outline(finishedCourseOne);
    expect(view.course('course-two')?.status).toBe('available');
    expect(view.lesson(C1)?.status).toBe('available');
  });

  it('moves the learner into the next course', () => {
    const next = findNextUp(COURSES, finishedCourseOne);
    expect(next.kind === 'lesson' && next.lesson.path).toBe(C1);
  });

  it('reports the whole programme as done at the end', () => {
    const everything = progressWith([A1, A2, B1, C1], [TEST_A, TEST_B, 'course-two/ch-c/test']);
    expect(findNextUp(COURSES, everything).kind).toBe('done');
  });
});

describe('walking the programme in order', () => {
  it('never gets stuck between the start and the end', () => {
    /*
     * The end-to-end guarantee: following `findNextUp` and completing whatever
     * it hands back must always reach the end. If any rule disagrees with any
     * other, this loop stalls and the learner would have too.
     */
    const lessons = new Set<string>();
    const tests = new Set<string>();
    const progress: ProgressLookup = {
      isLessonComplete: (path) => lessons.has(path),
      isLessonStarted: () => false,
      isTestPassed: (path) => tests.has(path),
    };

    const totalSteps =
      COURSES.reduce((total, course) => total + course.lessonCount, 0) +
      COURSES.reduce((total, course) => total + course.chapters.length, 0);

    for (let step = 0; step < totalSteps; step += 1) {
      const next = findNextUp(COURSES, progress);
      expect(next.kind, `stuck after ${step} steps`).not.toBe('done');
      if (next.kind === 'lesson') lessons.add(next.lesson.path);
      if (next.kind === 'test') tests.add(next.chapter.test.path);
    }

    expect(findNextUp(COURSES, progress).kind).toBe('done');
  });
});

describe('traversal helpers', () => {
  const chapterA = COURSES[0]!.chapters[0]!;

  it('finds the next and previous lesson in a chapter', () => {
    const [first, second] = chapterA.lessons;
    expect(nextLessonIn(chapterA, first!)?.path).toBe(second!.path);
    expect(previousLessonIn(chapterA, second!)?.path).toBe(first!.path);
  });

  it('returns nothing past either end', () => {
    const [first, second] = chapterA.lessons;
    expect(previousLessonIn(chapterA, first!)).toBeUndefined();
    expect(nextLessonIn(chapterA, second!)).toBeUndefined();
  });
});
