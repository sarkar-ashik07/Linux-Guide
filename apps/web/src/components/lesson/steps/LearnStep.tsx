'use client';

import type { Lesson } from '@linuxguide/curriculum';
import { ProseRenderer } from '@/components/prose/ProseRenderer';
import { RichText } from '@/components/prose/RichText';

/** Step 1. The explanation, with nothing to do and nothing to click. */
export function LearnStep({ lesson }: { lesson: Lesson }) {
  return (
    <article>
      <h1 className="mb-2.5 text-balance font-mono text-[27px] font-bold leading-tight tracking-tight">
        {lesson.title}
      </h1>
      <p className="prose-lesson text-muted mb-8 max-w-[52ch] text-lg">{lesson.summary}</p>

      <section className="border-line bg-surface mb-10 rounded border px-5 py-4">
        <p className="text-accent mb-2 font-mono text-[10px] uppercase tracking-[0.12em]">
          What you will learn
        </p>
        <ul className="prose-lesson text-muted flex list-outside list-disc flex-col gap-1.5 pl-5">
          {lesson.objectives.map((objective, index) => (
            <li key={index}>
              <RichText>{objective}</RichText>
            </li>
          ))}
        </ul>
      </section>

      <ProseRenderer blocks={lesson.read} />
    </article>
  );
}
