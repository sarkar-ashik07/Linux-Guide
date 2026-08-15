/**
 * The programme, resolved and indexed.
 *
 * Courses are imported explicitly rather than discovered from the filesystem so
 * the bundle stays statically analysable and identical on the server and in the
 * browser. The cost is one import line per course, paid in `courses/index.ts`;
 * a test asserts that no content file on disk has been left unregistered, so
 * the cost cannot turn into a silently missing lesson.
 */

import { COURSE_INPUTS } from './courses';
import { resolveCourses } from './resolve';
import type { Chapter, ChapterTest, ContentPath, Course, Lesson, Milestone } from './types';

/** Every course, in programme order. */
export const COURSES: readonly Course[] = resolveCourses(COURSE_INPUTS);

export const ALL_CHAPTERS: readonly Chapter[] = COURSES.flatMap((course) => course.chapters);

export const ALL_LESSONS: readonly Lesson[] = ALL_CHAPTERS.flatMap((chapter) => chapter.lessons);

export const ALL_TESTS: readonly ChapterTest[] = ALL_CHAPTERS.map((chapter) => chapter.test);

export const ALL_MILESTONES: readonly Milestone[] = ALL_CHAPTERS.flatMap((chapter) =>
  chapter.milestone ? [chapter.milestone] : [],
);

const COURSE_BY_SLUG = new Map(COURSES.map((course) => [course.slug, course]));
const CHAPTER_BY_PATH = new Map(ALL_CHAPTERS.map((chapter) => [chapter.path, chapter]));
const LESSON_BY_PATH = new Map(ALL_LESSONS.map((lesson) => [lesson.path, lesson]));
const MILESTONE_BY_PATH = new Map(ALL_MILESTONES.map((milestone) => [milestone.path, milestone]));

export function getCourse(slug: string): Course | undefined {
  return COURSE_BY_SLUG.get(slug);
}

export function getChapter(courseSlug: string, chapterSlug: string): Chapter | undefined {
  return CHAPTER_BY_PATH.get(`${courseSlug}/${chapterSlug}`);
}

export function getLesson(
  courseSlug: string,
  chapterSlug: string,
  lessonSlug: string,
): Lesson | undefined {
  return LESSON_BY_PATH.get(`${courseSlug}/${chapterSlug}/${lessonSlug}`);
}

export function getLessonByPath(path: ContentPath): Lesson | undefined {
  return LESSON_BY_PATH.get(path);
}

export function getChapterByPath(path: ContentPath): Chapter | undefined {
  return CHAPTER_BY_PATH.get(path);
}

export function getMilestoneByPath(path: ContentPath): Milestone | undefined {
  return MILESTONE_BY_PATH.get(path);
}

export function getMilestone(courseSlug: string, chapterSlug: string): Milestone | undefined {
  return MILESTONE_BY_PATH.get(`${courseSlug}/${chapterSlug}/milestone`);
}

/** The chapter a lesson belongs to. Always defined for a resolved lesson. */
export function getChapterOf(lesson: Lesson): Chapter | undefined {
  return getChapter(lesson.courseSlug, lesson.chapterSlug);
}

export function getCourseOf(item: { courseSlug: string }): Course | undefined {
  return COURSE_BY_SLUG.get(item.courseSlug);
}
