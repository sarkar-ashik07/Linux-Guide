'use client';

import {
  buildPythonOutline,
  nextPythonThing,
  pythonLessonPath,
  pythonTestPath,
  type PythonChapterNode,
} from '@linuxguide/curriculum';
import { useMemo } from 'react';
import { useProgress } from './store';

/**
 * The Python course with its lock states resolved.
 *
 * The rules themselves live in `python-navigation.ts`, in the curriculum
 * package, and are tested there without a browser. This hook only supplies the
 * two questions those rules ask about a learner.
 *
 * **`hydrated` matters and callers must respect it.** Storage is read after
 * mount, so for one frame every lesson looks incomplete — which would render
 * the whole course locked and then unlock it. Everything below reports "nothing
 * done yet" until storage has landed, and a caller showing lock state has to
 * wait for `hydrated` before drawing anything a learner would act on.
 */
export function usePythonOutline(): {
  outline: PythonChapterNode[];
  hydrated: boolean;
  isLessonOpen: (chapterSlug: string, lessonSlug: string) => boolean;
  isTestOpen: (chapterSlug: string) => boolean;
  lessonLockedReason: (chapterSlug: string, lessonSlug: string) => string | undefined;
  next: { label: string; href: string } | undefined;
  completeLesson: (chapterSlug: string, lessonSlug: string) => void;
} {
  const { state, hydrated, completeLesson } = useProgress();

  return useMemo(() => {
    const lookup = {
      isLessonComplete: (path: string) =>
        hydrated && state.lessons[path]?.completedAt !== undefined,
      isTestPassed: (path: string) => hydrated && state.tests[path]?.passedAt !== undefined,
    };

    const outline = buildPythonOutline(lookup);

    const find = (chapterSlug: string, lessonSlug: string) =>
      outline
        .find((chapter) => chapter.chapter.slug === chapterSlug)
        ?.lessons.find((lesson) => lesson.lesson.slug === lessonSlug);

    return {
      outline,
      hydrated,
      isLessonOpen: (chapterSlug, lessonSlug) => find(chapterSlug, lessonSlug)?.status !== 'locked',
      isTestOpen: (chapterSlug) =>
        outline.find((chapter) => chapter.chapter.slug === chapterSlug)?.test.status !== 'locked',
      lessonLockedReason: (chapterSlug, lessonSlug) => find(chapterSlug, lessonSlug)?.lockedReason,
      next: nextPythonThing(lookup),
      completeLesson: (chapterSlug, lessonSlug) =>
        completeLesson(pythonLessonPath(chapterSlug, lessonSlug)),
    };
  }, [state, hydrated, completeLesson]);
}

export { pythonLessonPath, pythonTestPath };
