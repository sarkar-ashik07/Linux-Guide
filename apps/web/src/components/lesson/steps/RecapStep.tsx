'use client';

import type { Chapter, Lesson } from '@linuxguide/curriculum';
import { RichText } from '@/components/prose/RichText';
import { ButtonLink } from '@/components/ui/Primitives';

/**
 * Step 6. The payoff.
 *
 * The old page marked a finished lesson with a twelve-pixel line of text below
 * the fold. Finishing something is the moment a learner decides whether to come
 * back, so it gets its own screen: what they learned, one task for their real
 * machine, and exactly one way onward.
 */
export function RecapStep({
  lesson,
  chapter,
  nextLesson,
}: {
  lesson: Lesson;
  chapter: Chapter;
  nextLesson: Lesson | undefined;
}) {
  return (
    <section>
      <p className="text-pass mb-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em]">
        ✓ Lesson complete
      </p>
      <h2 className="mb-6 font-mono text-2xl font-bold">{lesson.title}</h2>

      <div className="border-pass bg-surface mb-8 rounded border p-5">
        <p className="text-faint mb-3 font-mono text-[10px] uppercase tracking-[0.12em]">
          What you learned
        </p>
        <ul className="prose-lesson text-fg flex flex-col gap-2">
          {lesson.recap.points.map((point, index) => (
            <li key={index} className="flex gap-2.5">
              <span className="text-pass shrink-0 font-mono text-xs" aria-hidden>
                ✓
              </span>
              <span>
                <RichText>{point}</RichText>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {lesson.commands.length > 0 ? (
        <div className="border-line mb-8 rounded border p-5">
          <p className="text-faint mb-3 font-mono text-[10px] uppercase tracking-[0.12em]">
            Commands from this lesson
          </p>
          <ul className="flex flex-col gap-1.5">
            {lesson.commands.map((reference) => (
              <li key={reference.command} className="flex flex-wrap items-baseline gap-x-3">
                <code className="text-accent font-mono text-[12.5px] font-semibold">
                  {reference.command}
                </code>
                <span className="text-muted text-[13px]">
                  <RichText>{reference.description}</RichText>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="border-accent bg-accent-soft mb-10 rounded border p-5">
        <p className="text-accent mb-2 font-mono text-[10px] uppercase tracking-[0.12em]">
          Now do this on your own machine
        </p>
        <p className="prose-lesson text-fg text-[1.03rem]">
          <RichText>{lesson.recap.homework}</RichText>
        </p>
      </div>

      <div className="border-line flex flex-wrap items-center gap-3 border-t pt-6">
        {nextLesson ? (
          <ButtonLink href={`/learning/${nextLesson.path}`}>
            Next lesson → {nextLesson.title}
          </ButtonLink>
        ) : (
          <ButtonLink href={`/learning/${chapter.path}/test`}>Take the chapter test →</ButtonLink>
        )}
        <ButtonLink href={`/learning/${chapter.path}`} variant="ghost">
          Back to {chapter.title}
        </ButtonLink>
      </div>

      {!nextLesson ? (
        <p className="text-muted mt-4 font-mono text-[11px]">
          That was the last lesson in this chapter. Pass the test to open the next one.
        </p>
      ) : null}
    </section>
  );
}
