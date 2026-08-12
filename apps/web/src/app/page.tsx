import { LESSONS, PHASES, getLessonsForPhase } from '@linuxguide/curriculum';
import Link from 'next/link';
import { LessonStatus, ProgressSummary } from '@/components/home/ProgressSummary';
import { Eyebrow, Pill, SectionHeading } from '@/components/ui/Primitives';

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-24 pt-8 sm:px-7">
      <section className="border-line mb-8 border-b pb-8">
        <Eyebrow>Linux Mint · security track</Eyebrow>
        <h1 className="mb-2.5 mt-2.5 text-balance font-mono text-3xl font-bold leading-tight tracking-tight">
          Learn Linux by doing it
        </h1>
        <p className="prose-lesson text-muted mb-6 max-w-[52ch] text-lg italic">
          Every lesson ends at a prompt. Read a little, then type until it is yours.
        </p>
        <ProgressSummary />
      </section>

      <section className="mb-12">
        <SectionHeading>The path</SectionHeading>
        <ol className="flex flex-col gap-2">
          {PHASES.map((phase) => {
            const lessons = getLessonsForPhase(phase.number);
            return (
              <li key={phase.number}>
                <div className="border-line bg-surface rounded border px-4 py-3.5">
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`font-mono text-lg font-bold tabular-nums ${
                        lessons.length > 0 ? 'text-accent' : 'text-faint'
                      }`}
                    >
                      {String(phase.number).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-sm font-bold">{phase.title}</p>
                      <p className="prose-lesson text-muted text-[0.92rem]">{phase.blurb}</p>
                    </div>
                    {lessons.length === 0 ? (
                      <Pill>Planned</Pill>
                    ) : (
                      <span className="text-faint font-mono text-[11px] tabular-nums">
                        {lessons.length} lesson{lessons.length === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>

                  {lessons.length > 0 ? (
                    <ul className="border-line mt-3 flex flex-col gap-0.5 border-t pt-3">
                      {lessons.map((lesson) => (
                        <li key={lesson.id}>
                          <Link
                            href={`/learn/${lesson.slug}`}
                            className="text-muted hover:bg-inset hover:text-fg flex items-baseline gap-2.5 rounded-sm px-1 py-1 font-mono text-[12.5px]"
                          >
                            <LessonStatus lessonId={lesson.id} />
                            <span className="truncate">{lesson.title}</span>
                            <span className="text-faint ml-auto shrink-0 text-[11px] tabular-nums">
                              {lesson.estimatedMinutes} min
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section>
        <SectionHeading>How this works</SectionHeading>
        <div className="prose-lesson text-fg flex flex-col gap-4">
          <p>
            Each lesson has three parts. <strong>Read</strong> is short — a page, not a chapter.{' '}
            <strong>Drill</strong> makes you type real commands and checks them.{' '}
            <strong>Practice</strong> drops you into a simulated Linux machine with objectives to
            complete.
          </p>
          <p>
            A lesson counts as done only when every drill, quiz question and objective passes.
            Drills you have passed come back later on a spaced schedule — one day, then three,
            seven, twenty-one, sixty — because a command you never repeat is a command you never
            learned.
          </p>
          <p className="border-accent text-muted border-l-2 py-1 pl-4 italic">
            The sandbox is a simulation. It exists so you can fail safely at 2am with no virtual
            machine running. It is not a substitute for a real install, which is why every lesson
            ends with something to do on your own machine.
          </p>
        </div>
      </section>
    </div>
  );
}

export const metadata = {
  alternates: { canonical: '/' },
  description: `Learn Linux from scratch with ${LESSONS.length} interactive lessons and a browser-based Linux emulator. Real commands, checked answers, nothing to install.`,
};
