import { PYTHON_CHAPTERS } from '@linuxguide/curriculum';
import type { Metadata } from 'next';
import { PythonCourseOutline } from '@/components/python/PythonCourseOutline';
import { Eyebrow, Lede, PageShell, PageTitle } from '@/components/ui/Primitives';

/**
 * The Python course, at its own static route.
 *
 * A static segment rather than a slug under `[course]`, and that is a
 * deliberate holding position. The registry is typed against the six-step
 * lesson, and a Python lesson is an authored block array; until the two are
 * reconciled this course cannot live in `COURSE_INPUTS`, and a route under
 * `[course]` would go looking for it there.
 *
 * Progression is **not** a casualty of that. The rules live in
 * `python-navigation.ts` and are tested there, exactly as the registry courses
 * have theirs in `navigation.ts` — lessons open one at a time, the test opens
 * when they are all done, and a later chapter waits on the previous test.
 *
 * What is still missing is only the registry: this course does not appear in
 * `outline`, so a few places list it separately. Each of those says so.
 */
export const metadata: Metadata = {
  title: 'Python from Zero',
  description:
    'Never written a line of code. Learn Python from the first program to a real one you can ship.',
  alternates: { canonical: '/learning/python-from-zero' },
};

export default function PythonCoursePage() {
  const lessons = PYTHON_CHAPTERS.flatMap((chapter) => chapter.lessons);
  const minutes = lessons.reduce((total, lesson) => total + lesson.minutes, 0);

  return (
    <PageShell>
      <Eyebrow>Course · in progress</Eyebrow>
      <PageTitle>Python from Zero</PageTitle>
      <Lede>
        Start from zero. Finish able to build, test and ship a real Python program, and explain
        every choice in it.
      </Lede>

      {/*
       * Counted, never written down. This line twice went stale as prose — it
       * claimed one chapter after a second landed, and named four lessons after
       * Chapter 1 was rewritten to six.
       */}
      <p className="text-faint mt-4 font-mono text-[11px] uppercase tracking-wider">
        {PYTHON_CHAPTERS.length} of 18 chapters written · {lessons.length} lessons · about{' '}
        {Math.round(minutes / 60)} hours
      </p>

      <div className="mt-8">
        <PythonCourseOutline />
      </div>
    </PageShell>
  );
}
