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
import type { ChapterInput, Course, CourseInput, LessonInput } from '../src/types';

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
      lab: {
        brief: 'fixture',
        objectives: [{ id: 'g1', text: 'do a thing', check: () => true }],
        solution: ['pwd'],
      },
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

/** A course whose first chapter ends in a milestone exam. */
const MILESTONE_INPUTS: CourseInput[] = [
  {
    slug: 'course-m',
    title: 'Course M',
    subtitle: 'gated',
    level: 'beginner',
    description: 'a course with a milestone after its first chapter',
    chapters: [
      {
        ...chapter('ch-one', ['m1']),
        milestone: {
          title: 'Milestone One',
          intro: 'A fixture milestone, long enough to satisfy the schema when it is checked.',
          items: [
            {
              kind: 'quiz',
              id: 'x1',
              question: 'q?',
              options: ['a', 'b'],
              answer: 0,
              explain: 'x',
            },
          ],
          lab: {
            brief: 'fixture',
            cwd: '/etc',
            objectives: [{ id: 'mg1', text: 'do a thing', check: () => true }],
            solution: ['pwd'],
          },
        },
      },
      chapter('ch-two', ['m2']),
    ],
  },
];

const M_COURSES = resolveCourses(MILESTONE_INPUTS);
const M_TEST = 'course-m/ch-one/test';
const M_EXAM = 'course-m/ch-one/milestone';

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

// ---------------------------------------------------------------------------
// Milestone exams
// ---------------------------------------------------------------------------

function milestoneView(progress: ProgressLookup) {
  const chapters = buildOutline(M_COURSES, progress).flatMap((course) => course.chapters);
  return {
    chapter: (path: string) => chapters.find((node) => node.chapter.path === path),
    milestone: chapters.find((node) => node.milestone !== undefined)?.milestone,
  };
}

describe('a chapter that ends in a milestone', () => {
  it('keeps the exam locked until the chapter test is passed', () => {
    const view = milestoneView(progressWith(['course-m/ch-one/m1']));
    expect(view.milestone?.status).toBe('locked');
    expect(view.milestone?.lockedReason).toContain('ch-one');
  });

  it('opens the exam once the chapter test is passed', () => {
    const view = milestoneView(progressWith(['course-m/ch-one/m1'], [M_TEST]));
    expect(view.milestone?.status).toBe('available');
  });

  /*
   * The rule the whole feature exists for. Passing the chapter test finishes
   * the chapter and does *not* open the next one — that is what makes the exam
   * a gate rather than a certificate.
   */
  it('still locks the next chapter after the chapter test is passed', () => {
    const view = milestoneView(progressWith(['course-m/ch-one/m1'], [M_TEST]));
    expect(view.chapter('course-m/ch-one')?.status).toBe('complete');
    expect(view.chapter('course-m/ch-two')?.status).toBe('locked');
  });

  it('names the exam as the thing holding the next chapter shut', () => {
    const view = milestoneView(progressWith(['course-m/ch-one/m1'], [M_TEST]));
    expect(view.chapter('course-m/ch-two')?.lockedReason).toContain('Milestone One');
  });

  it('opens the next chapter once the exam is passed', () => {
    const view = milestoneView(progressWith(['course-m/ch-one/m1'], [M_TEST, M_EXAM]));
    expect(view.chapter('course-m/ch-two')?.status).toBe('available');
  });

  it('sends the learner to the exam rather than past it', () => {
    const next = findNextUp(M_COURSES, progressWith(['course-m/ch-one/m1'], [M_TEST]));
    expect(next.kind).toBe('milestone');
  });

  it('moves on to the next chapter once the exam is behind them', () => {
    const next = findNextUp(M_COURSES, progressWith(['course-m/ch-one/m1'], [M_TEST, M_EXAM]));
    expect(next).toMatchObject({ kind: 'lesson', lesson: { path: 'course-m/ch-two/m2' } });
  });

  it('covers the chapters up to and including its own', () => {
    expect(M_COURSES[0]?.chapters[0]?.milestone?.covers).toEqual(['course-m/ch-one']);
    expect(M_COURSES[0]?.chapters[0]?.milestone?.number).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// Tracks
// ---------------------------------------------------------------------------

/*
 * A track is the one thing the old model could not say: that a second subject
 * does not build on the first. The rules inside a track are unchanged, so every
 * test below has a partner above it asserting the untracked case still holds.
 */

function course(slug: string, track?: string): CourseInput {
  return {
    slug,
    title: slug,
    subtitle: 'a fixture course',
    level: 'beginner',
    description: 'A fixture course used only to exercise the track rules in tests.',
    ...(track === undefined ? {} : { track }),
    chapters: [chapter(`${slug}-ch`, [`${slug}-l1`])],
  };
}

/** Finishes every lesson and test in the given courses. */
function finished(...courses: Course[]): ProgressLookup {
  const lessons = courses.flatMap((entry) =>
    entry.chapters.flatMap((chapterOf) => chapterOf.lessons.map((entryLesson) => entryLesson.path)),
  );
  const tests = courses.flatMap((entry) =>
    entry.chapters.map((chapterOf) => chapterOf.test.path),
  );
  return progressWith(lessons, tests);
}

describe('courses with no track', () => {
  it('still require the previous course, and are still numbered in order', () => {
    // The compatibility guarantee. Every course authored so far is untracked,
    // and this is the assertion that says tracks changed nothing for them.
    expect(COURSES.map((entry) => entry.requires)).toEqual([undefined, 'course-one']);
    expect(COURSES.map((entry) => entry.number)).toEqual([1, 2]);
    expect(COURSES.every((entry) => entry.track === undefined)).toBe(true);
  });
});

describe('a second track', () => {
  const TRACKED = resolveCourses([course('linux-one'), course('linux-two'), course('sql', 'sql')]);
  const [linuxOne, linuxTwo, sql] = TRACKED;

  it('does not make the new course wait for an unrelated one', () => {
    expect(sql?.requires).toBeUndefined();
    expect(linuxTwo?.requires).toBe('linux-one');
  });

  it('numbers each track from one', () => {
    // "Course 2" would be a lie on a course that requires nothing.
    expect([linuxOne?.number, linuxTwo?.number, sql?.number]).toEqual([1, 2, 1]);
  });

  it('opens the first course of every track at once', () => {
    const outlined = buildOutline(TRACKED, progressWith());
    expect(outlined.map((node) => node.status)).toEqual(['available', 'locked', 'available']);
  });

  it('still names what holds a later course in the same track shut', () => {
    const outlined = buildOutline(TRACKED, progressWith());
    expect(outlined[1]?.lockedReason).toContain('linux-one');
  });

  it('opens the second course of a track once the first is done', () => {
    const outlined = buildOutline(TRACKED, finished(linuxOne!));
    expect(outlined[1]?.status).toBe('available');
  });
});

describe('tracks interleaved in the array', () => {
  /*
   * The reason `buildOutline` resolves `requires` by slug instead of reaching
   * for `courses[index - 1]`. Here the previous entry and the previous course
   * in the track are different courses, and only one of them is the gate.
   */
  const MIXED = resolveCourses([
    course('x-one', 'x'),
    course('y-one', 'y'),
    course('x-two', 'x'),
    course('y-two', 'y'),
  ]);

  it('gates on the previous course in the track, not the previous entry', () => {
    expect(MIXED.map((entry) => entry.requires)).toEqual([
      undefined,
      undefined,
      'x-one',
      'y-one',
    ]);
  });

  it('unlocks the second course of a track from its own track only', () => {
    const outlined = buildOutline(MIXED, finished(MIXED[0]!));
    expect(outlined.map((node) => node.status)).toEqual([
      'complete',
      'available',
      'available',
      'locked',
    ]);
  });

  it('sends the learner on to the next track once one is exhausted', () => {
    const next = findNextUp(MIXED, finished(MIXED[0]!, MIXED[2]!));
    expect(next).toMatchObject({ kind: 'lesson', lesson: { courseSlug: 'y-one' } });
  });

  it('reports the whole programme as done when every track is finished', () => {
    expect(findNextUp(MIXED, finished(...MIXED)).kind).toBe('done');
  });

  it('never gets stuck walking a programme with two tracks', () => {
    // The same end-to-end guarantee as the single-track walk above: following
    // `findNextUp` must always reach the end, whatever order the tracks sit in.
    const lessons = new Set<string>();
    const tests = new Set<string>();
    const progress: ProgressLookup = {
      isLessonComplete: (path) => lessons.has(path),
      isLessonStarted: () => false,
      isTestPassed: (path) => tests.has(path),
    };

    const totalSteps =
      MIXED.reduce((total, entry) => total + entry.lessonCount, 0) +
      MIXED.reduce((total, entry) => total + entry.chapters.length, 0);

    for (let step = 0; step < totalSteps; step += 1) {
      const next = findNextUp(MIXED, progress);
      expect(next.kind, `stuck after ${step} steps`).not.toBe('done');
      if (next.kind === 'lesson') lessons.add(next.lesson.path);
      if (next.kind === 'test') tests.add(next.chapter.test.path);
    }

    expect(findNextUp(MIXED, progress).kind).toBe('done');
  });
});
