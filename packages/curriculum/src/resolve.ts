/**
 * Turns authored content into the shape the app reads.
 *
 * Everything here is derived from position in an array: a lesson's number is
 * its index, its path is built from its parents' slugs, and a course requires
 * the course before it in its own track. Nothing derived is ever authored, so
 * nothing derived can ever fall out of sync.
 *
 * Runs once at module load over static imports, so the cost is paid at build
 * time and the result is a plain frozen object graph.
 */

import type {
  Chapter,
  ChapterInput,
  ChapterTest,
  Course,
  CourseInput,
  Lesson,
  LessonInput,
  LessonSeo,
  Milestone,
  TrackId,
} from './types';

/** Minutes budgeted for a chapter test, on top of its lessons. */
const TEST_MINUTES = 5;

/**
 * Search metadata for a lesson that did not author its own.
 *
 * The description is the lesson summary verbatim — the schema constrains a
 * summary to search-result length precisely so it can serve both jobs, rather
 * than making every author write the same sentence twice.
 *
 * The subject comes from the first word of the course slug: `linux-basics`
 * gives "linux", `sql-from-zero` gives "sql". Derived rather than authored, for
 * the same reason everything else here is — and it stops a second course
 * shipping fifty lessons that all claim to be about Linux.
 */
function deriveSeo(
  lesson: Pick<LessonInput, 'title' | 'summary' | 'commands'>,
  courseSlug: string,
): LessonSeo {
  // The command word only, so `ls -l` and `ls -a` do not become two keywords.
  const commandWords = lesson.commands.map((reference) => reference.command.split(/\s+/)[0] ?? '');
  const subject = (courseSlug.split('-')[0] ?? '').toLowerCase();

  const keywords = [
    lesson.title.toLowerCase(),
    ...commandWords.filter(Boolean).map((word) => `${word} command`),
    subject,
    `${subject} for beginners`,
  ];

  return {
    description: lesson.summary,
    // Deduplicated and capped: the schema allows at most ten.
    keywords: [...new Set(keywords)].filter(Boolean).slice(0, 10),
  };
}

function resolveLesson<C>(
  lesson: LessonInput<C>,
  index: number,
  courseSlug: string,
  chapterSlug: string,
): Lesson<C> {
  return {
    ...lesson,
    path: `${courseSlug}/${chapterSlug}/${lesson.slug}`,
    number: index + 1,
    courseSlug,
    chapterSlug,
    seo: lesson.seo ?? deriveSeo(lesson, courseSlug),
  };
}

function resolveChapter<C>(
  chapter: ChapterInput<C>,
  index: number,
  courseSlug: string,
): Chapter<C> {
  const path = `${courseSlug}/${chapter.slug}`;

  const lessons = chapter.lessons.map((lesson, lessonIndex) =>
    resolveLesson(lesson, lessonIndex, courseSlug, chapter.slug),
  );

  const test: ChapterTest<C> = {
    ...chapter.test,
    path: `${path}/test`,
    courseSlug,
    chapterSlug: chapter.slug,
  };

  return {
    slug: chapter.slug,
    title: chapter.title,
    goal: chapter.goal,
    intro: chapter.intro,
    path,
    number: index + 1,
    courseSlug,
    lessons,
    test,
    minutes: lessons.reduce((total, lesson) => total + lesson.minutes, 0) + TEST_MINUTES,
  };
}

/**
 * Attaches each authored milestone to its chapter.
 *
 * A milestone covers every chapter since the previous one, which is why this
 * runs over the whole course rather than inside `resolveChapter`. Insert a
 * chapter between two milestones and the later exam widens to include it, with
 * nothing to edit — the same rule that keeps lesson numbers honest.
 */
function attachMilestones<C>(
  chapters: Chapter<C>[],
  inputs: readonly ChapterInput<C>[],
): Chapter<C>[] {
  let coveredFrom = 0;
  let number = 0;

  return chapters.map((chapter, index) => {
    const authored = inputs[index]?.milestone;
    if (!authored) return chapter;

    number += 1;
    const covers = chapters.slice(coveredFrom, index + 1).map((covered) => covered.path);
    coveredFrom = index + 1;

    const milestone: Milestone<C> = {
      ...authored,
      path: `${chapter.path}/milestone`,
      courseSlug: chapter.courseSlug,
      chapterSlug: chapter.slug,
      number,
      covers,
    };

    return { ...chapter, milestone };
  });
}

/**
 * Resolves the whole programme.
 *
 * Course prerequisites come from order alone: a course needs the one before it
 * **in its own track**, and that is the only dependency the system can express.
 * A richer graph would let the programme grow cycles and unreachable branches,
 * and a learner is never helped by being offered four possible next things.
 *
 * A track is what lets a second subject start from zero. SQL does not build on
 * Linux, so putting them on one line would have made the first course a toll
 * gate on the second. Within a track nothing changes: still linear, still one
 * next thing. Courses that declare no track share the default line and behave
 * exactly as they did before tracks existed.
 *
 * `number` counts within the track for the same reason — a course that requires
 * nothing is the first course of something, whatever its position in the array.
 */
export function resolveCourses<C>(inputs: readonly CourseInput<C>[]): Course<C>[] {
  /** The slug of the last course seen on each track, and how many there were. */
  const lastOnTrack = new Map<TrackId | undefined, { slug: string; count: number }>();

  return inputs.map((course) => {
    const chapters = attachMilestones(
      course.chapters.map((chapter, chapterIndex) =>
        resolveChapter(chapter, chapterIndex, course.slug),
      ),
      course.chapters,
    );

    const previous = lastOnTrack.get(course.track);
    lastOnTrack.set(course.track, { slug: course.slug, count: (previous?.count ?? 0) + 1 });

    return {
      slug: course.slug,
      title: course.title,
      subtitle: course.subtitle,
      level: course.level,
      description: course.description,
      ...(course.track === undefined ? {} : { track: course.track }),
      // Defaulted rather than optional on the resolved course: the runner has
      // to pick a console for every course, so "unspecified" is not a state the
      // app should ever have to handle.
      environment: course.environment ?? 'shell',
      path: course.slug,
      number: (previous?.count ?? 0) + 1,
      chapters,
      ...(previous ? { requires: previous.slug } : {}),
      lessonCount: chapters.reduce((total, chapter) => total + chapter.lessons.length, 0),
      minutes: chapters.reduce((total, chapter) => total + chapter.minutes, 0),
    };
  });
}
