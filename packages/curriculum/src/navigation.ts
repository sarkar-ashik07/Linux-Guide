/**
 * What is open, what is locked, and what to do next.
 *
 * The whole progression is these five rules:
 *
 * 1. The first course is open. Every later course needs the one before it.
 * 2. The first chapter of an open course is open. Every later chapter needs
 *    the previous chapter's test to have been passed.
 * 3. The first lesson of an open chapter is open. Every later lesson needs the
 *    lesson before it.
 * 4. A chapter test opens once every lesson in that chapter is finished.
 * 5. A chapter is finished when its test is passed — which, given rule 4,
 *    means everything in it is done.
 *
 * Every function here is pure and takes progress as an argument, so unlocking
 * can be tested without a browser, a store, or a rendered component.
 */

import type { Chapter, ContentPath, Course, Lesson } from './types';

/**
 * The little the curriculum needs to know about a learner.
 *
 * Deliberately an interface rather than a concrete state object: the web app
 * stores progress in `localStorage`, tests pass a plain `Set`, and neither has
 * to know about the other.
 */
export interface ProgressLookup {
  /** Every step of the lesson passed. */
  isLessonComplete: (path: ContentPath) => boolean;
  /** At least one step touched, but not finished. */
  isLessonStarted: (path: ContentPath) => boolean;
  /** The chapter test answered with every item correct. */
  isTestPassed: (path: ContentPath) => boolean;
}

/**
 * How an item appears in the sidebar.
 *
 * Four states, not two. The old model could only say "done" or "not done",
 * which made a lesson someone had half-finished look identical to one they had
 * never opened — and that is the state most likely to bring them back.
 */
export type Status = 'locked' | 'available' | 'in-progress' | 'complete';

export interface LessonNode {
  kind: 'lesson';
  lesson: Lesson;
  status: Status;
  /** Plain-language reason, shown instead of a dead grey row. */
  lockedReason?: string;
}

export interface TestNode {
  kind: 'test';
  path: ContentPath;
  itemCount: number;
  status: Status;
  lockedReason?: string;
}

export interface ChapterNode {
  kind: 'chapter';
  chapter: Chapter;
  status: Status;
  lockedReason?: string;
  lessons: LessonNode[];
  test: TestNode;
  /** Finished lessons, for the "3/5" counter in the sidebar. */
  lessonsComplete: number;
}

export interface CourseNode {
  kind: 'course';
  course: Course;
  status: Status;
  lockedReason?: string;
  chapters: ChapterNode[];
  chaptersComplete: number;
}

/** A chapter is finished only once its test has been passed. */
export function isChapterComplete(chapter: Chapter, progress: ProgressLookup): boolean {
  return progress.isTestPassed(chapter.test.path);
}

export function isCourseComplete(course: Course, progress: ProgressLookup): boolean {
  return course.chapters.every((chapter) => isChapterComplete(chapter, progress));
}

/** Rule 4: the test waits until every lesson in the chapter is finished. */
export function areLessonsComplete(chapter: Chapter, progress: ProgressLookup): boolean {
  return chapter.lessons.every((lesson) => progress.isLessonComplete(lesson.path));
}

function statusOf(complete: boolean, started: boolean, unlocked: boolean): Status {
  if (complete) return 'complete';
  if (!unlocked) return 'locked';
  return started ? 'in-progress' : 'available';
}

/**
 * Resolves one course into the tree the sidebar and chapter pages render.
 *
 * `previous` is the course before this one, or undefined for the first.
 */
export function buildCourseNode(
  course: Course,
  previous: Course | undefined,
  progress: ProgressLookup,
): CourseNode {
  const courseUnlocked = previous === undefined || isCourseComplete(previous, progress);

  // Only reachable when `previous` exists: the first course is never locked.
  const courseLockedReason = `Finish "${previous?.title ?? 'the previous course'}" first.`;

  const chapters: ChapterNode[] = course.chapters.map((chapter, index) => {
    const previousChapter = course.chapters[index - 1];
    const chapterUnlocked =
      courseUnlocked &&
      (previousChapter === undefined || isChapterComplete(previousChapter, progress));

    const lessons: LessonNode[] = chapter.lessons.map((lesson, lessonIndex) => {
      const previousLesson = chapter.lessons[lessonIndex - 1];
      const lessonUnlocked =
        chapterUnlocked &&
        (previousLesson === undefined || progress.isLessonComplete(previousLesson.path));

      return {
        kind: 'lesson',
        lesson,
        status: statusOf(
          progress.isLessonComplete(lesson.path),
          progress.isLessonStarted(lesson.path),
          lessonUnlocked,
        ),
        ...(lessonUnlocked
          ? {}
          : {
              lockedReason: previousLesson
                ? `Finish "${previousLesson.title}" to open this.`
                : `Finish chapter ${(previousChapter?.number ?? 0).toString()} to open this.`,
            }),
      };
    });

    const lessonsDone = areLessonsComplete(chapter, progress);
    const testPassed = progress.isTestPassed(chapter.test.path);
    const testUnlocked = chapterUnlocked && lessonsDone;

    const test: TestNode = {
      kind: 'test',
      path: chapter.test.path,
      itemCount: chapter.test.items.length,
      status: statusOf(testPassed, false, testUnlocked),
      ...(testUnlocked
        ? {}
        : { lockedReason: 'Finish every lesson in this chapter to open the test.' }),
    };

    const lessonsComplete = chapter.lessons.filter((lesson) =>
      progress.isLessonComplete(lesson.path),
    ).length;

    return {
      kind: 'chapter',
      chapter,
      status: statusOf(testPassed, lessonsComplete > 0, chapterUnlocked),
      ...(chapterUnlocked
        ? {}
        : {
            lockedReason: previousChapter
              ? `Pass the "${previousChapter.title}" test to open this.`
              : courseLockedReason,
          }),
      lessons,
      test,
      lessonsComplete,
    };
  });

  const chaptersComplete = chapters.filter((node) => node.status === 'complete').length;

  return {
    kind: 'course',
    course,
    status: statusOf(chaptersComplete === chapters.length, chaptersComplete > 0, courseUnlocked),
    ...(courseUnlocked ? {} : { lockedReason: courseLockedReason }),
    chapters,
    chaptersComplete,
  };
}

export function buildOutline(courses: readonly Course[], progress: ProgressLookup): CourseNode[] {
  return courses.map((course, index) => buildCourseNode(course, courses[index - 1], progress));
}

/** Where the "Continue" button goes. */
export type NextUp =
  | { kind: 'lesson'; lesson: Lesson; chapter: Chapter; course: Course }
  | { kind: 'test'; chapter: Chapter; course: Course }
  | { kind: 'done' };

/**
 * The single next thing to do, walking the programme in order.
 *
 * Returns the first lesson that is open and unfinished; if a chapter's lessons
 * are all done, its test. There is deliberately never more than one answer —
 * a learner who has to choose what to do next often chooses nothing.
 */
export function findNextUp(courses: readonly Course[], progress: ProgressLookup): NextUp {
  const outline = buildOutline(courses, progress);

  for (const courseNode of outline) {
    if (courseNode.status === 'locked') break;

    for (const chapterNode of courseNode.chapters) {
      if (chapterNode.status === 'locked') break;
      if (chapterNode.status === 'complete') continue;

      const lesson = chapterNode.lessons.find(
        (node) => node.status === 'available' || node.status === 'in-progress',
      );
      if (lesson) {
        return {
          kind: 'lesson',
          lesson: lesson.lesson,
          chapter: chapterNode.chapter,
          course: courseNode.course,
        };
      }

      if (chapterNode.test.status !== 'locked' && chapterNode.test.status !== 'complete') {
        return { kind: 'test', chapter: chapterNode.chapter, course: courseNode.course };
      }
    }
  }

  return { kind: 'done' };
}

/** The lesson after this one, within the same chapter. */
export function nextLessonIn(chapter: Chapter, lesson: Lesson): Lesson | undefined {
  return chapter.lessons[lesson.number];
}

export function previousLessonIn(chapter: Chapter, lesson: Lesson): Lesson | undefined {
  return lesson.number >= 2 ? chapter.lessons[lesson.number - 2] : undefined;
}

/** The chapter after this one, within the same course. */
export function nextChapterIn(course: Course, chapter: Chapter): Chapter | undefined {
  return course.chapters[chapter.number];
}
