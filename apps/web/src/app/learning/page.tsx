import { COURSES } from '@linuxguide/curriculum';
import type { Metadata } from 'next';
import { CourseList } from '@/components/learning/CourseList';
import { Eyebrow, Lede, PageShell, PageTitle } from '@/components/ui/Primitives';

export const metadata: Metadata = {
  title: 'Learning',
  description:
    'The full Linux programme: every course and chapter, from your first terminal command through to using Linux confidently every day.',
  alternates: { canonical: '/learning' },
};

/** Every course in the programme, in order. */
export default function LearningPage() {
  return (
    <PageShell>
      <Eyebrow>Learning</Eyebrow>
      <PageTitle>The programme</PageTitle>
      <Lede>
        Work through it in order. Each chapter opens when you pass the one before it, so you are
        never asked to use something you have not been taught.
      </Lede>

      <div className="mt-8">
        <CourseList />
      </div>

      {COURSES.length === 1 ? (
        <p className="border-line text-muted mt-10 border-t pt-5 font-mono text-xs">
          More courses are being written: Linux Power User, then Linux for Security.
        </p>
      ) : null}
    </PageShell>
  );
}
