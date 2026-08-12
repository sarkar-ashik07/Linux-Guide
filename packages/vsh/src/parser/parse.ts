/**
 * Turns a command line into a pipeline of stages with redirections attached.
 *
 * Supported grammar (deliberately a teaching subset):
 *
 *   line     := pipeline (';' pipeline)*
 *   pipeline := stage ('|' stage)*
 *   stage    := word+ redirection*
 *   redir    := ('>' | '>>' | '2>' | '&>' | '<') word
 */

import { UsageError } from '../errors';
import { tokenize, type Token } from './tokenize';

export type RedirectionOperator = '>' | '>>' | '2>' | '&>' | '<';

export interface Redirection {
  operator: RedirectionOperator;
  target: string;
}

export interface Stage {
  tokens: Token[];
  redirections: Redirection[];
}

export interface Pipeline {
  stages: Stage[];
}

const REDIRECT_OPERATORS = new Set<string>(['>', '>>', '2>', '&>', '<']);

/** Splits on `;`, then on `|`, respecting quotes. */
export function parseLine(line: string): Pipeline[] {
  const trimmed = line.trim();
  if (trimmed === '' || trimmed.startsWith('#')) return [];

  return splitTop(trimmed, ';')
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0)
    .map(parsePipeline);
}

export function parsePipeline(source: string): Pipeline {
  const stages = splitTop(source, '|').map((segment) => parseStage(segment.trim()));
  if (stages.some((stage) => stage.tokens.length === 0)) {
    throw new UsageError('bash: syntax error near unexpected token `|`');
  }
  return { stages };
}

function parseStage(source: string): Stage {
  const tokens = tokenize(source);
  const words: Token[] = [];
  const redirections: Redirection[] = [];

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index]!;

    if (!token.quoted && REDIRECT_OPERATORS.has(token.value)) {
      const target = tokens[index + 1];
      if (!target) throw new UsageError('bash: syntax error near unexpected token `newline`');
      redirections.push({ operator: token.value as RedirectionOperator, target: target.value });
      index += 1;
      continue;
    }

    // Handle the common unspaced form, e.g. `echo hi >out.txt`.
    if (!token.quoted) {
      const match = /^(2>|&>|>>|>|<)(.+)$/.exec(token.value);
      if (match?.[1] && match[2]) {
        redirections.push({ operator: match[1] as RedirectionOperator, target: match[2] });
        continue;
      }
    }

    words.push(token);
  }

  return { tokens: words, redirections };
}

/**
 * Splits on a delimiter that appears outside quotes.
 *
 * Written by hand rather than with a regex because a quoted `|` inside an awk
 * program must not split the pipeline.
 */
function splitTop(source: string, delimiter: string): string[] {
  const parts: string[] = [];
  let current = '';
  let quote: string | null = null;

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]!;

    if (char === '\\' && index + 1 < source.length) {
      current += char + source[index + 1]!;
      index += 1;
      continue;
    }
    if (quote) {
      current += char;
      if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      current += char;
      continue;
    }
    if (char === delimiter) {
      parts.push(current);
      current = '';
      continue;
    }
    current += char;
  }

  parts.push(current);
  return parts;
}
