import { PYTHON_CHAPTERS, PYTHON_LESSONS } from '@linuxguide/curriculum';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CourseList } from '@/components/learning/CourseList';
import { Eyebrow, Lede, PageShell, PageTitle, Pill } from '@/components/ui/Primitives';

export const metadata: Metadata = {
  title: 'Learning',
  description:
    'Every course: Linux from your first terminal command, SQL from your first query, and Python from your first line of code.',
  alternates: { canonical: '/learning' },
};

/** Every course in the programme, in order. */
export default function LearningPage() {
  return (
    <PageShell>
      <Eyebrow>Learning</Eyebrow>
      <PageTitle>The programme</PageTitle>
      <Lede>
        Work through a course in order. Each chapter opens when you pass the one before it, so you
        are never asked to use something you have not been taught.
      </Lede>

      <div className="mt-8">
        <CourseList />
      </div>

      {/*
       * Python is listed apart from `CourseList` rather than inside it.
       *
       * That list is built from the progress outline, and Python is not in the
       * registry yet — it has no unlocking, no progress record and one chapter.
       * Rendering it through the same component would mean inventing a progress
       * figure for a course that does not track any, which is a small lie told
       * on the busiest page in the app. Listing it plainly, and saying what it
       * is, costs nothing and stays true.
       *
       * This block goes away the moment the course joins `COURSE_INPUTS`.
       */}
      <section className="mt-4">
        <Link
          href="/learning/python-from-zero"
          className="border-line bg-surface hover:border-accent block rounded border p-5"
        >
          <div className="mb-2 flex flex-wrap items-center gap-2.5">
            <span className="text-accent font-mono text-lg font-bold tabular-nums">01</span>
            <span className="font-mono text-base font-bold">Python from Zero</span>
            <Pill tone="neutral">Beginner</Pill>
            <Pill tone="active">In progress</Pill>
          </div>

          <p className="prose-lesson text-muted mb-4">
            Start from zero. Finish able to build, test and ship a real Python program, and explain
            every choice in it.
          </p>

          <p className="text-faint font-mono text-[11px] tabular-nums">
            {PYTHON_CHAPTERS.length} of 18 chapters written · {PYTHON_LESSONS.length} lessons · open
            one at a time
          </p>
        </Link>
      </section>

      <p className="border-line text-muted mt-10 border-t pt-5 font-mono text-xs">
        Three tracks, and none of them needs the others. More Linux courses are being written: Linux
        Power User, then Linux for Security.
      </p>
    </PageShell>
  );
}
