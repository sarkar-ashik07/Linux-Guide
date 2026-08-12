/**
 * Turns authored content into the shape the app reads.
 *
 * Everything here is derived from position in an array: a lesson's number is
 * its index, its path is built from its parents' slugs, and a course requires
 * the course before it. Nothing derived is ever authored, so nothing derived
 * can ever fall out of sync.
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
} from './types';

/** Minutes budgeted for a chapter test, on top of its lessons. */
const TEST_MINUTES = 5;

/**
 * Search metadata for a lesson that did not author its own.
 *
 * The description is the lesson summary verbatim — the schema constrains a
 * summary to search-result length precisely so it can serve both jobs, rather
 * than making every author write the same sentence twice.
 */
function deriveSeo(lesson: LessonInput): LessonSeo {
  // The command word only, so `ls -l` and `ls -a` do not become two keywords.
  const commandWords = lesson.commands.map((reference) => reference.command.split(/\s+/)[0] ?? '');

  const keywords = [
    lesson.title.toLowerCase(),
    ...commandWords.filter(Boolean).map((word) => `${word} command`),
    'linux',
    'linux for beginners',
  ];

  return {
    description: lesson.summary,
    // Deduplicated and capped: the schema allows at most ten.
    keywords: [...new Set(keywords)].slice(0, 10),
  };
}

function resolveLesson(
  lesson: LessonInput,
  index: number,
  courseSlug: string,
  chapterSlug: string,
): Lesson {
  return {
    ...lesson,
    path: `${courseSlug}/${chapterSlug}/${lesson.slug}`,
    number: index + 1,
    courseSlug,
    chapterSlug,
    seo: lesson.seo ?? deriveSeo(lesson),
  };
}

function resolveChapter(chapter: ChapterInput, index: number, courseSlug: string): Chapter {
  const path = `${courseSlug}/${chapter.slug}`;

  const lessons = chapter.lessons.map((lesson, lessonIndex) =>
    resolveLesson(lesson, lessonIndex, courseSlug, chapter.slug),
  );

  const test: ChapterTest = {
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
 * Resolves the whole programme.
 *
 * Course prerequisites come from order alone: course two needs course one, and
 * that is the only dependency the system can express. A richer graph would let
 * the programme grow cycles and unreachable branches, and a learner is never
 * helped by being offered four possible next things.
 */
export function resolveCourses(inputs: readonly CourseInput[]): Course[] {
  return inputs.map((course, index) => {
    const chapters = course.chapters.map((chapter, chapterIndex) =>
      resolveChapter(chapter, chapterIndex, course.slug),
    );

    const previous = inputs[index - 1];

    return {
      slug: course.slug,
      title: course.title,
      subtitle: course.subtitle,
      level: course.level,
      description: course.description,
      path: course.slug,
      number: index + 1,
      chapters,
      ...(previous ? { requires: previous.slug } : {}),
      lessonCount: chapters.reduce((total, chapter) => total + chapter.lessons.length, 0),
      minutes: chapters.reduce((total, chapter) => total + chapter.minutes, 0),
    };
  });
}
