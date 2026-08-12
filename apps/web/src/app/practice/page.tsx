import type { Metadata } from 'next';
import { DueReviews } from '@/components/practice/DueReviews';
import { Terminal } from '@/components/terminal/Terminal';
import { Eyebrow, Lede, PageShell, PageTitle, SectionHeading } from '@/components/ui/Primitives';

export const metadata: Metadata = {
  title: 'Practice',
  description:
    'A free Linux terminal in your browser, plus the drills you have learned coming back on a spaced schedule so they stick.',
  alternates: { canonical: '/practice' },
};

/**
 * Free practice.
 *
 * Absorbs what used to be two separate pages. "Review" on its own was a dead
 * link on day one — nothing is due until tomorrow — so it now shares a page
 * with the open terminal, which is always worth opening.
 */
export default function PracticePage() {
  return (
    <PageShell>
      <Eyebrow>Practice</Eyebrow>
      <PageTitle>Practice</PageTitle>
      <Lede>
        A terminal with no goals and nothing to check. Break things and see what happens. Below it
        are any drills due to come back to you.
      </Lede>

      <section className="mt-8">
        <SectionHeading>Free terminal</SectionHeading>
        <Terminal height="h-[26rem]" label="free" />
        <div className="prose-lesson text-fg mt-5 flex flex-col gap-3">
          <p>
            This is a simulated Linux machine. Type <code className="inline-code">help</code> to see
            every command it knows, or <code className="inline-code">tree</code> to see how the
            files are laid out.
          </p>
          <p className="border-accent text-muted border-l-2 py-1 pl-4">
            Nothing here is real, and nothing you type can break anything.
          </p>
        </div>
      </section>

      <section className="mt-12">
        <SectionHeading>Coming back to you</SectionHeading>
        <DueReviews />
      </section>
    </PageShell>
  );
}
