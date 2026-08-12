import { Fragment, type ReactNode } from 'react';

/**
 * Renders the two inline conventions the content model allows.
 *
 * Deliberately not a markdown parser. Content is authored by us, and the
 * renderer must never be able to receive arbitrary HTML — so exactly two
 * constructs are understood and everything else is literal text.
 */

const TOKEN = /(`[^`]+`|\*\*[^*]+\*\*)/g;

export function RichText({ children }: { children: string }): ReactNode {
  const parts = children.split(TOKEN).filter((part) => part !== '');

  return parts.map((part, index) => {
    const key = `${index}-${part.slice(0, 8)}`;

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={key} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="text-fg font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }

    return <Fragment key={key}>{part}</Fragment>;
  });
}

/** Strips the inline markup, for use in `<title>` and meta descriptions. */
export function toPlainText(value: string): string {
  return value.replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1');
}
