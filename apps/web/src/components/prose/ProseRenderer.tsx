import type { ProseBlock } from '@linuxguide/curriculum';
import { RichText } from './RichText';

/**
 * Turns typed prose blocks into markup.
 *
 * A server component: lesson prose never changes at runtime, so it ships as
 * HTML with no JavaScript attached and stays fully indexable.
 */
export function ProseRenderer({ blocks }: { blocks: readonly ProseBlock[] }) {
  return (
    <div className="prose-lesson text-fg flex flex-col gap-4">
      {blocks.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </div>
  );
}

function Block({ block }: { block: ProseBlock }) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p>
          <RichText>{block.text}</RichText>
        </p>
      );

    case 'heading':
      return (
        <h2 className="text-muted mt-4 font-mono text-sm font-bold uppercase tracking-[0.1em]">
          <RichText>{block.text}</RichText>
        </h2>
      );

    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <Tag
          className={`flex list-outside flex-col gap-2 pl-6 ${
            block.ordered ? 'list-decimal' : 'list-disc'
          }`}
        >
          {block.items.map((item, index) => (
            <li key={index}>
              <RichText>{item}</RichText>
            </li>
          ))}
        </Tag>
      );
    }

    case 'note':
      return (
        <p className="border-accent text-muted border-l-2 py-1 pl-4 italic">
          <RichText>{block.text}</RichText>
        </p>
      );

    case 'warning':
      return (
        <p className="border-accent bg-accent-soft text-fg rounded border px-4 py-3">
          <RichText>{block.text}</RichText>
        </p>
      );

    case 'terminal':
      return (
        <figure className="flex flex-col gap-2">
          <pre className="term-scroll border-line bg-term-bg text-term-fg overflow-x-auto rounded border px-4 py-3 font-mono text-[13px] leading-relaxed">
            <code>{block.lines.join('\n')}</code>
          </pre>
          {block.caption ? (
            <figcaption className="text-faint font-mono text-[11px]">
              <RichText>{block.caption}</RichText>
            </figcaption>
          ) : null}
        </figure>
      );

    case 'table':
      return (
        <div className="border-line overflow-x-auto rounded border">
          <table className="w-full border-collapse text-left font-sans text-sm">
            <thead>
              <tr className="bg-surface">
                {block.headers.map((header, index) => (
                  <th
                    key={index}
                    scope="col"
                    className="border-line text-muted border-b px-4 py-2 font-mono text-[11px] uppercase tracking-wider"
                  >
                    <RichText>{header}</RichText>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-line border-b last:border-b-0">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="text-muted px-4 py-2 align-top">
                      <RichText>{cell}</RichText>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
