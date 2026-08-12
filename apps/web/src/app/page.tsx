import { COURSES } from '@linuxguide/curriculum';
import { ContinueCard } from '@/components/home/ContinueCard';
import { Eyebrow, PageShell, PageTitle, SectionHeading } from '@/components/ui/Primitives';

/**
 * The dashboard.
 *
 * One decision on screen: continue. The full programme lives at /learning, so
 * this page never asks a beginner to choose what to study — the most reliable
 * way to make someone study nothing.
 */
export default function HomePage() {
  return (
    <PageShell>
      <Eyebrow>Dashboard</Eyebrow>
      <PageTitle>Learn Linux by doing it</PageTitle>
      <p className="prose-lesson text-muted mb-8 max-w-[52ch] text-lg">
        Read a little, then type it yourself until it sticks. Nothing to install.
      </p>

      <ContinueCard />

      <section className="mt-12">
        <SectionHeading>How a lesson works</SectionHeading>
        <ol className="prose-lesson text-fg flex flex-col gap-2.5">
          {[
            ['Learn', 'A short page explaining one idea.'],
            ['Commands', 'The commands you just met, in one table.'],
            ['Practice', 'You type each command yourself. The app checks it.'],
            ['Try it', 'A real prompt in a safe machine, with goals to reach.'],
            ['Check', 'A few questions to confirm you understood.'],
            ['Recap', 'What you learned, and one task for your own machine.'],
          ].map(([name, what], index) => (
            <li key={name} className="flex gap-3">
              <span className="text-accent shrink-0 font-mono text-xs tabular-nums">
                {index + 1}
              </span>
              <span>
                <strong className="font-mono text-[0.95em]">{name}</strong> — {what}
              </span>
            </li>
          ))}
        </ol>
        <p className="border-accent text-muted mt-5 border-l-2 py-1 pl-4">
          Finish every lesson in a chapter to open its test. Pass the test to open the next chapter.
          You need every answer right, and you can retake it as many times as you like.
        </p>
      </section>
    </PageShell>
  );
}

export const metadata = {
  alternates: { canonical: '/' },
  description: `Learn Linux from scratch with interactive lessons and a Linux terminal that runs in your browser. ${COURSES[0]?.chapters.length ?? 0} chapters, real commands, nothing to install.`,
};
