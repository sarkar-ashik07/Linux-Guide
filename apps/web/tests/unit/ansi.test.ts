import { ansi } from '@linuxguide/vsh';
import { describe, expect, it } from 'vitest';
import { parseAnsi, parseAnsiLines } from '@/lib/ansi';

describe('parseAnsi', () => {
  it('returns plain text as a single unstyled span', () => {
    expect(parseAnsi('hello')).toEqual([{ text: 'hello', bold: false, color: null }]);
  });

  it('reads colour emitted by the emulator', () => {
    // Round-trips against the real producer rather than a hand-written escape.
    const spans = parseAnsi(ansi.green('ok'));
    expect(spans).toEqual([{ text: 'ok', bold: false, color: 'green' }]);
  });

  it('reads the bold-blue a directory listing uses', () => {
    const spans = parseAnsi(ansi.directory('etc'));
    expect(spans).toEqual([{ text: 'etc', bold: true, color: 'blue' }]);
  });

  it('resets styling after a span', () => {
    const spans = parseAnsi(`${ansi.red('bad')} fine`);
    expect(spans[0]?.color).toBe('red');
    expect(spans[1]).toEqual({ text: ' fine', bold: false, color: null });
  });

  it('keeps text either side of a highlighted match', () => {
    const spans = parseAnsi(`before ${ansi.match('hit')} after`);
    expect(spans.map((span) => span.text)).toEqual(['before ', 'hit', ' after']);
    expect(spans[1]?.bold).toBe(true);
  });

  it('drops unknown codes rather than printing them', () => {
    expect(parseAnsi('[99mtext[0m')).toEqual([{ text: 'text', bold: false, color: null }]);
  });

  it('produces nothing for an empty string', () => {
    expect(parseAnsi('')).toEqual([]);
  });
});

describe('parseAnsiLines', () => {
  it('splits on newlines and drops a single trailing one', () => {
    expect(parseAnsiLines('a\nb\n')).toHaveLength(2);
  });

  it('returns no lines for empty output', () => {
    expect(parseAnsiLines('')).toEqual([]);
    expect(parseAnsiLines('\n')).toEqual([]);
  });

  it('preserves a blank line in the middle of output', () => {
    expect(parseAnsiLines('a\n\nb')).toHaveLength(3);
  });
});
