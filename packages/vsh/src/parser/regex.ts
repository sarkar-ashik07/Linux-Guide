/**
 * POSIX regular expressions, translated to the JavaScript engine.
 *
 * This module exists because of a divergence that was documented rather than
 * fixed, and documenting it was not good enough. Patterns were treated as
 * *extended* regular expressions everywhere, but `grep` and `sed` both default
 * to the older **basic** syntax, where `|`, `+`, `?`, `(` and `{` are ordinary
 * characters until backslashed. So `grep 'a|b' file` found nothing on a real
 * machine and matched half the file here, and `grep 'a\|b'` did the reverse.
 *
 * Neither answer announced itself as wrong, which is the failure mode the rest
 * of this package was rebuilt to eliminate.
 *
 * The two dialects differ only in which characters need escaping to become
 * operators, so one scanner handles both with a flag.
 */

/**
 * POSIX bracket classes, as JavaScript character-class bodies.
 *
 * These are the names a learner meets in any grep tutorial, and JavaScript has
 * no equivalent syntax, so they have to be expanded by hand.
 */
const POSIX_CLASSES: Record<string, string> = {
  alpha: 'A-Za-z',
  digit: '0-9',
  alnum: 'A-Za-z0-9',
  upper: 'A-Z',
  lower: 'a-z',
  space: '\\s',
  blank: ' \\t',
  punct: '!-/:-@\\[-`{-~',
  xdigit: '0-9A-Fa-f',
  cntrl: '\\x00-\\x1f\\x7f',
  print: '\\x20-\\x7e',
  graph: '\\x21-\\x7e',
  word: '\\w',
};

/** Characters that are literal in JavaScript only when escaped. */
const JS_SPECIAL = new Set([
  '.',
  '*',
  '+',
  '?',
  '(',
  ')',
  '[',
  ']',
  '{',
  '}',
  '|',
  '^',
  '$',
  '\\',
  '/',
]);

function literal(character: string): string {
  return JS_SPECIAL.has(character) ? `\\${character}` : character;
}

/**
 * Copies a bracket expression such as `[^a-z]` or `[[:digit:]]` verbatim,
 * expanding POSIX class names on the way.
 *
 * Returns the translated text and the index just past the closing `]`. POSIX
 * says a `]` immediately after `[` or `[^` is a literal `]`, which is why the
 * first character is taken unconditionally.
 */
function readBracket(source: string, start: number): { text: string; next: number } {
  let index = start + 1;
  let body = '';

  if (source[index] === '^') {
    body += '^';
    index += 1;
  }
  if (source[index] === ']') {
    body += '\\]';
    index += 1;
  }

  while (index < source.length && source[index] !== ']') {
    const posix = /^\[:([a-z]+):\]/.exec(source.slice(index));
    if (posix?.[1]) {
      body += POSIX_CLASSES[posix[1]] ?? '';
      index += posix[0].length;
      continue;
    }
    // A backslash is an ordinary character inside a POSIX bracket expression,
    // but JavaScript reads it as an escape, so it has to be doubled.
    body += source[index] === '\\' ? '\\\\' : source[index]!;
    index += 1;
  }

  // An unterminated `[` is a literal `[` to POSIX.
  if (index >= source.length) return { text: '\\[', next: start + 1 };
  return { text: `[${body}]`, next: index + 1 };
}

/**
 * Translates a POSIX pattern into JavaScript regular-expression source.
 *
 * `extended` selects ERE (`grep -E`, `egrep`) over the default BRE.
 */
export function posixToJs(pattern: string, extended: boolean): string {
  let out = '';
  let index = 0;

  /**
   * True where a `*` would have nothing to repeat, and POSIX therefore reads
   * it as an ordinary asterisk: at the very start, or straight after an
   * anchor, a group opening or an alternation.
   */
  const atStart = (): boolean => out === '' || /(?:^|[(|])\^?$/.test(out);

  while (index < pattern.length) {
    const character = pattern[index]!;

    if (character === '\\') {
      const next = pattern[index + 1];
      index += 2;
      if (next === undefined) {
        out += '\\\\';
        continue;
      }
      // `\<` and `\>` are GNU's word boundaries; JavaScript spells both `\b`.
      if (next === '<' || next === '>') {
        out += '\\b';
        continue;
      }
      // In BRE a backslash *creates* an operator; in ERE it removes one.
      if (!extended && '(){}|+?'.includes(next)) {
        out += next;
        continue;
      }
      if (extended && '(){}|+?'.includes(next)) {
        out += `\\${next}`;
        continue;
      }
      // Backreferences and the class shorthands both pass straight through.
      if (/[1-9wWsSbBdD]/.test(next)) {
        out += `\\${next}`;
        continue;
      }
      out += literal(next);
      continue;
    }

    if (character === '[') {
      const bracket = readBracket(pattern, index);
      out += bracket.text;
      index = bracket.next;
      continue;
    }

    if (character === '*') {
      out += atStart() ? '\\*' : '*';
      index += 1;
      continue;
    }

    // The characters that separate the two dialects: operators in ERE, plain
    // text in BRE unless they were backslashed above.
    if ('(){}|+?'.includes(character)) {
      out += extended ? character : `\\${character}`;
      index += 1;
      continue;
    }

    out += character;
    index += 1;
  }

  return out;
}

/**
 * Builds a matcher, or returns `null` for a pattern the engine rejects.
 *
 * `fixed` is `grep -F`: the pattern is text, not a pattern at all.
 */
export function compilePosix(
  pattern: string,
  options: { extended?: boolean; fixed?: boolean; ignoreCase?: boolean; global?: boolean } = {},
): RegExp | null {
  const source = options.fixed
    ? pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    : posixToJs(pattern, options.extended === true);

  const flags = `${options.global === false ? '' : 'g'}${options.ignoreCase === true ? 'i' : ''}`;
  try {
    return new RegExp(source, flags);
  } catch {
    return null;
  }
}
