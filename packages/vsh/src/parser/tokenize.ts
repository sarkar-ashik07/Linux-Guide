/**
 * Quote-aware tokenizer.
 *
 * Handles the quoting rules a beginner meets first: single quotes are literal,
 * double quotes allow variable expansion later in the pipeline, and a
 * backslash escapes the next character. Getting this right matters because
 * "why did my filename with a space break?" is a lesson, not an edge case.
 */

export interface Token {
  value: string;
  /** True when the token came from quotes, which suppresses globbing. */
  quoted: boolean;
}

export function tokenize(line: string): Token[] {
  const tokens: Token[] = [];
  let value = '';
  let quoted = false;
  let started = false;
  let quote: '"' | "'" | null = null;

  const push = (): void => {
    if (!started) return;
    tokens.push({ value, quoted });
    value = '';
    quoted = false;
    started = false;
  };

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]!;

    if (quote) {
      if (char === quote) {
        quote = null;
      } else if (char === '\\' && quote === '"' && index + 1 < line.length) {
        /*
         * Inside double quotes a backslash only escapes `$`, a backtick, `"`
         * and itself. Before anything else it is an ordinary character, and
         * eating it was wrong in a way that showed: `echo -e "a\tb"` printed
         * `atb`, and `grep "\." file` searched for a plain `.` that matches
         * everything. Both are lines a learner types in this course.
         */
        const next = line[index + 1]!;
        if (next === '$' || next === '`' || next === '"' || next === '\\') {
          index += 1;
          value += next;
        } else {
          value += char;
        }
      } else {
        value += char;
      }
      started = true;
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      quoted = true;
      started = true;
      continue;
    }

    if (char === '\\' && index + 1 < line.length) {
      index += 1;
      value += line[index]!;
      started = true;
      quoted = true;
      continue;
    }

    if (char === ' ' || char === '\t') {
      push();
      continue;
    }

    value += char;
    started = true;
  }

  push();
  return tokens;
}

/** True when a line has an unterminated quote — the shell would prompt `>`. */
export function hasUnterminatedQuote(line: string): boolean {
  let quote: string | null = null;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '\\') {
      index += 1;
      continue;
    }
    if (quote) {
      if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") quote = char;
  }
  return quote !== null;
}
