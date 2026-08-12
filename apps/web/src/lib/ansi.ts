/**
 * ANSI SGR parser.
 *
 * The emulator emits real escape codes, so the renderer is a general ANSI
 * consumer rather than a pile of special cases. Only the subset coreutils
 * actually produces is handled — bold, the eight basic foreground colours, and
 * reset — which covers `ls --color`, `grep --color` and everything else the
 * curriculum uses.
 */

export interface AnsiSpan {
  text: string;
  bold: boolean;
  color: AnsiColor | null;
}

export type AnsiColor = 'red' | 'green' | 'yellow' | 'blue' | 'magenta' | 'cyan' | 'white';

const COLORS: Record<number, AnsiColor> = {
  31: 'red',
  32: 'green',
  33: 'yellow',
  34: 'blue',
  35: 'magenta',
  36: 'cyan',
  37: 'white',
};

// eslint-disable-next-line no-control-regex -- parsing terminal escapes is the job
const SGR = /\[([0-9;]*)m/g;

/** Screen-clearing sequences, handled by the terminal component rather than here. */
// eslint-disable-next-line no-control-regex -- see above
export const CLEAR_SCREEN = /\[2J(?:\[H)?/;

/**
 * Splits text into styled spans.
 *
 * Unknown codes are ignored rather than rendered literally: a stray escape
 * should never leak visible garbage into a lesson.
 */
export function parseAnsi(text: string): AnsiSpan[] {
  const spans: AnsiSpan[] = [];
  let bold = false;
  let color: AnsiColor | null = null;
  let cursor = 0;

  SGR.lastIndex = 0;
  let match = SGR.exec(text);

  const push = (value: string): void => {
    if (value.length === 0) return;
    spans.push({ text: value, bold, color });
  };

  while (match !== null) {
    push(text.slice(cursor, match.index));

    for (const rawCode of (match[1] ?? '').split(';')) {
      const code = Number.parseInt(rawCode === '' ? '0' : rawCode, 10);
      if (code === 0) {
        bold = false;
        color = null;
      } else if (code === 1) {
        bold = true;
      } else if (code === 22) {
        bold = false;
      } else if (code === 39) {
        color = null;
      } else if (COLORS[code]) {
        color = COLORS[code];
      }
    }

    cursor = match.index + match[0].length;
    match = SGR.exec(text);
  }

  push(text.slice(cursor));
  return spans;
}

/** Splits ANSI-bearing output into lines, preserving styling across each line. */
export function parseAnsiLines(text: string): AnsiSpan[][] {
  const withoutTrailing = text.endsWith('\n') ? text.slice(0, -1) : text;
  if (withoutTrailing === '') return [];
  // Parse whole then split, so a colour opened on one line does not bleed into
  // the next in a way the emulator did not intend.
  return withoutTrailing.split('\n').map((line) => parseAnsi(line));
}
