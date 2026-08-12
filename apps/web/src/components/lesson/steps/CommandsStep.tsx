'use client';

import type { Lesson } from '@linuxguide/curriculum';
import { RichText } from '@/components/prose/RichText';

/**
 * Step 2. The commands from the reading, in one table.
 *
 * A separate step rather than a box inside the prose, because this is the page
 * a learner comes back to. Telling them so is what makes them come back.
 */
export function CommandsStep({ lesson }: { lesson: Lesson }) {
  return (
    <section>
      <h2 className="mb-2 font-mono text-xl font-bold">The commands</h2>
      <p className="prose-lesson text-muted mb-6 max-w-[54ch]">
        These are the commands from the last page. You do not need to memorise them. Come back to
        this list whenever you need it.
      </p>

      <div className="border-line overflow-hidden rounded border">
        {lesson.commands.map((reference, index) => (
          <div
            key={reference.command}
            className={`grid gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[minmax(9rem,13rem)_1fr] ${
              index % 2 === 0 ? 'bg-surface' : ''
            } ${index === lesson.commands.length - 1 ? '' : 'border-line border-b'}`}
          >
            <code className="text-accent break-words font-mono text-[13px] font-semibold">
              {reference.command}
            </code>
            <span className="text-muted text-[13.5px]">
              <RichText>{reference.description}</RichText>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
