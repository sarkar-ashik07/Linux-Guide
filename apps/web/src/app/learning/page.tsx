import type { Metadata } from 'next';
import { CourseList } from '@/components/learning/CourseList';
import { Eyebrow, Lede, PageShell, PageTitle } from '@/components/ui/Primitives';

export const metadata: Metadata = {
  title: 'Learning',
  description: 'Learn Linux from your first terminal command and SQL from your first query.',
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

      <p className="border-line text-muted mt-10 border-t pt-5 font-mono text-xs">
        Two tracks. Start with Linux or SQL; neither course requires the other.
      </p>
    </PageShell>
  );
}
