/**
 * What is open, what is locked, and what to do next.
 *
 * The whole progression is these six rules:
 *
 * 1. The first course of a track is open. Every later course on that track
 *    needs the one before it. Tracks are independent, so a second subject can
 *    start from zero — the programme is linear *per track*, which is what keeps
 *    the guarantee below intact: no cycles, no unreachable branches, and never
 *    more than one next thing inside a track.
 * 2. The first chapter of an open course is open. Every later chapter needs
 *    the previous chapter's test to have been passed.
 * 3. The first lesson of an open chapter is open. Every later lesson needs the
 *    lesson before it.
 * 4. A chapter test opens once every lesson in that chapter is finished.
 * 5. A chapter is finished when its test is passed — which, given rule 4,
 *    means everything in it is done.
 * 6. Where a chapter carries a **milestone exam**, that exam opens once the
 *    chapter's own test is passed, and the next chapter needs it passed too.
 *
 * Every function here is pure and takes progress as an argument, so unlocking
 * can be tested without a browser, a store, or a rendered component.
 */

import type { Chapter, ContentPath, Course, Lesson, Milestone, ObjectiveContext } from './types';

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

/*
 * The node types below are generic over the lab context only because the
 * content they carry is. Nothing in this file reads a lab or calls a check —
 * unlocking is arithmetic over paths — so the parameter is pure pass-through,
 * and `CourseNode` with no argument still means what it always did.
 */

export interface LessonNode<C = ObjectiveContext> {
  kind: 'lesson';
  lesson: Lesson<C>;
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

/**
 * Rendered as a sibling of the chapters rather than inside one.
 *
 * It hangs off a chapter in the data because that is where its position comes
 * from, but it covers a run of them, and showing it nested inside the last one
 * would say something untrue about what it examines.
 */
export interface MilestoneNode<C = ObjectiveContext> {
  kind: 'milestone';
  milestone: Milestone<C>;
  itemCount: number;
  status: Status;
  lockedReason?: string;
}

export interface ChapterNode<C = ObjectiveContext> {
  kind: 'chapter';
  chapter: Chapter<C>;
  status: Status;
  lockedReason?: string;
  lessons: LessonNode<C>[];
  test: TestNode;
  milestone?: MilestoneNode<C>;
  /** Finished lessons, for the "3/5" counter in the sidebar. */
  lessonsComplete: number;
}

export interface CourseNode<C = ObjectiveContext> {
  kind: 'course';
  course: Course<C>;
  status: Status;
  lockedReason?: string;
  chapters: ChapterNode<C>[];
  chaptersComplete: number;
}

/** A chapter is finished only once its test has been passed. */
export function isChapterComplete<C>(chapter: Chapter<C>, progress: ProgressLookup): boolean {
  return progress.isTestPassed(chapter.test.path);
}

export function isMilestonePassed<C>(chapter: Chapter<C>, progress: ProgressLookup): boolean {
  return chapter.milestone === undefined || progress.isTestPassed(chapter.milestone.path);
}

/**
 * Everything this chapter gates: its own test, and any milestone after it.
 *
 * This — not `isChapterComplete` — is what the next chapter waits on. Passing
 * Chapter 3's test while its milestone is outstanding leaves Chapter 3 finished
 * and Chapter 4 shut, which is exactly the intent.
 */
export function isChapterCleared<C>(chapter: Chapter<C>, progress: ProgressLookup): boolean {
  return isChapterComplete(chapter, progress) && isMilestonePassed(chapter, progress);
}

export function isCourseComplete<C>(course: Course<C>, progress: ProgressLookup): boolean {
  return course.chapters.every((chapter) => isChapterCleared(chapter, progress));
}

/** Rule 4: the test waits until every lesson in the chapter is finished. */
export function areLessonsComplete<C>(chapter: Chapter<C>, progress: ProgressLookup): boolean {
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
 * `previous` is the course this one requires — the previous course **on the
 * same track** — or undefined when nothing gates it. Callers should not reach
 * for the previous array entry; `buildOutline` resolves `course.requires`,
 * which is the only place the answer is derived.
 */
export function buildCourseNode<C>(
  course: Course<C>,
  previous: Course<C> | undefined,
  progress: ProgressLookup,
): CourseNode<C> {
  const courseUnlocked = previous === undefined || isCourseComplete(previous, progress);

  // Only reachable when `previous` exists: the first course is never locked.
  const courseLockedReason = `Finish "${previous?.title ?? 'the previous course'}" first.`;

  const chapters: ChapterNode<C>[] = course.chapters.map((chapter, index) => {
    const previousChapter = course.chapters[index - 1];
    const chapterUnlocked =
      courseUnlocked &&
      (previousChapter === undefined || isChapterCleared(previousChapter, progress));

    const lessons: LessonNode<C>[] = chapter.lessons.map((lesson, lessonIndex) => {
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

    // Opens the moment this chapter's test is passed, and holds the next
    // chapter shut until it too is passed.
    const milestoneNode: MilestoneNode<C> | undefined = chapter.milestone
      ? {
          kind: 'milestone',
          milestone: chapter.milestone,
          itemCount: chapter.milestone.items.length,
          status: statusOf(
            progress.isTestPassed(chapter.milestone.path),
            false,
            chapterUnlocked && testPassed,
          ),
          ...(chapterUnlocked && testPassed
            ? {}
            : { lockedReason: `Pass the "${chapter.title}" test to open this.` }),
        }
      : undefined;

    // A locked chapter names the thing actually holding it shut, which is the
    // milestone when there is one — telling someone to pass a test they have
    // already passed is how a learner concludes the app is broken.
    const previousGate =
      previousChapter?.milestone && !isMilestonePassed(previousChapter, progress)
        ? `Pass the "${previousChapter.milestone.title}" to open this.`
        : previousChapter
          ? `Pass the "${previousChapter.title}" test to open this.`
          : courseLockedReason;

    return {
      kind: 'chapter',
      chapter,
      status: statusOf(testPassed, lessonsComplete > 0, chapterUnlocked),
      ...(chapterUnlocked ? {} : { lockedReason: previousGate }),
      lessons,
      test,
      ...(milestoneNode ? { milestone: milestoneNode } : {}),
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

/**
 * Resolves the whole programme into the tree the app renders.
 *
 * What gates a course is looked up by slug rather than taken from the previous
 * array entry. That is the tracks change in one line: with a single track the
 * required course *is* the previous entry, and with two the array interleaves
 * them, so position stopped being the answer while `requires` stayed correct.
 */
export function buildOutline<C>(
  courses: readonly Course<C>[],
  progress: ProgressLookup,
): CourseNode<C>[] {
  const bySlug = new Map(courses.map((course) => [course.slug, course]));

  return courses.map((course) =>
    buildCourseNode(
      course,
      course.requires === undefined ? undefined : bySlug.get(course.requires),
      progress,
    ),
  );
}

/** Where the "Continue" button goes. */
export type NextUp<C = ObjectiveContext> =
  | { kind: 'lesson'; lesson: Lesson<C>; chapter: Chapter<C>; course: Course<C> }
  | { kind: 'test'; chapter: Chapter<C>; course: Course<C> }
  | { kind: 'milestone'; milestone: Milestone<C>; chapter: Chapter<C>; course: Course<C> }
  | { kind: 'done' };

/**
 * The single next thing to do, walking the programme in order.
 *
 * Returns the first lesson that is open and unfinished; if a chapter's lessons
 * are all done, its test. There is deliberately never more than one answer —
 * a learner who has to choose what to do next often chooses nothing.
 *
 * A locked course is skipped rather than stopping the walk. On one track that
 * makes no difference, because everything after a locked course is locked too.
 * With two it is the whole point: a learner stalled on Linux Basics should
 * still be offered the first SQL lesson, since nothing is holding it shut.
 * Chapters keep the `break`, because a chapter really does gate the next one.
 */
export function findNextUp<C>(courses: readonly Course<C>[], progress: ProgressLookup): NextUp<C> {
  const outline = buildOutline(courses, progress);

  for (const courseNode of outline) {
    if (courseNode.status === 'locked') continue;

    for (const chapterNode of courseNode.chapters) {
      if (chapterNode.status === 'locked') break;

      if (chapterNode.status !== 'complete') {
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

      // Checked even when the chapter itself reads as complete: the milestone
      // is the last thing standing between the learner and the next chapter.
      const milestone = chapterNode.milestone;
      if (milestone && milestone.status !== 'locked' && milestone.status !== 'complete') {
        return {
          kind: 'milestone',
          milestone: milestone.milestone,
          chapter: chapterNode.chapter,
          course: courseNode.course,
        };
      }
    }
  }

  return { kind: 'done' };
}

/** The lesson after this one, within the same chapter. */
export function nextLessonIn<C>(chapter: Chapter<C>, lesson: Lesson<C>): Lesson<C> | undefined {
  return chapter.lessons[lesson.number];
}

export function previousLessonIn<C>(chapter: Chapter<C>, lesson: Lesson<C>): Lesson<C> | undefined {
  return lesson.number >= 2 ? chapter.lessons[lesson.number - 2] : undefined;
}

/** The chapter after this one, within the same course. */
export function nextChapterIn<C>(course: Course<C>, chapter: Chapter<C>): Chapter<C> | undefined {
  return course.chapters[chapter.number];
}
