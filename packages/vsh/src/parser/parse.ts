/**
 * Turns a command line into a pipeline of stages with redirections attached.
 *
 * Supported grammar (deliberately a teaching subset):
 *
 *   line     := pipeline ((';' | '&&' | '||') pipeline)*
 *   pipeline := stage ('|' stage)*
 *   stage    := word+ redirection*
 *   redir    := ('>' | '>>' | '2>' | '&>' | '2>&1' | '<') word
 *
 * Everything outside that subset is **refused by name**, never guessed at.
 * `echo a && echo b` used to print `a && echo b`, because an operator nobody
 * had implemented arrived as an ordinary argument. Silence is the failure mode
 * this module exists to prevent.
 */

import { UsageError } from '../errors';
import { tokenize, type Token } from './tokenize';

export type RedirectionOperator = '>' | '>>' | '2>' | '2>>' | '&>' | '<' | '2>&1' | '1>&2';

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

/** How a pipeline is joined to the one before it. */
export type Connector = ';' | '&&' | '||';

export interface PipelineStep {
  pipeline: Pipeline;
  /** `;` for the first step, and for anything separated by a semicolon. */
  connector: Connector;
}

const REDIRECT_OPERATORS = new Set<string>(['>', '>>', '2>', '2>>', '&>', '<']);

/** Redirections that copy one descriptor onto another and take no target. */
const DUPLICATIONS = new Set<string>(['2>&1', '1>&2']);

/**
 * Shell syntax this emulator does not implement.
 *
 * Each entry is matched against the unquoted parts of a line and answered with
 * a plain statement of the limit. A refusal teaches nothing false; a wrong
 * answer does. The wording says "this sandbox" rather than imitating a bash
 * error, because bash supports all of these and pretending otherwise would be
 * its own small lie.
 */
const UNSUPPORTED: { pattern: RegExp; what: string; hint: string }[] = [
  { pattern: /\$\(\(/, what: 'arithmetic, $(( ))', hint: 'Work the number out yourself' },
  { pattern: /\$\(/, what: 'command substitution, $( )', hint: 'Run the inner command first' },
  { pattern: /`/, what: 'command substitution, backticks', hint: 'Run the inner command first' },
  { pattern: /<<</, what: 'here-strings, <<<', hint: 'Use echo and a pipe' },
  { pattern: /<</, what: 'here-documents, <<', hint: 'Write the file first, then redirect with <' },
  { pattern: />\|/, what: 'this redirection form', hint: 'Use >, >>, 2>, &> or 2>&1' },
  // `&` that is not `&&`, not `&>`, and not the `&` of `2>&1`.
  {
    pattern: /(?<![>&])&(?!&|>)/,
    what: 'background jobs, &',
    hint: 'Commands here run to completion',
  },
  {
    pattern: /[(){}]/,
    what: 'subshells, grouping and brace expansion',
    hint: 'Run the commands one at a time',
  },
  { pattern: /(^|\s)!/, what: 'history expansion, !', hint: 'Use history, then retype the line' },
];

/** Words that begin a construct the emulator has no interpreter for. */
const KEYWORDS = new Map<string, string>([
  ['if', 'if'],
  ['then', 'if'],
  ['fi', 'if'],
  ['elif', 'if'],
  ['else', 'if'],
  ['for', 'for'],
  ['while', 'while'],
  ['until', 'until'],
  ['do', 'a loop'],
  ['done', 'a loop'],
  ['case', 'case'],
  ['esac', 'case'],
  ['function', 'shell functions'],
  ['[', 'test, [ ]'],
  ['[[', 'test, [[ ]]'],
  ['test', 'test'],
]);

/**
 * Blanks out every quoted region so a scan only sees real syntax.
 *
 * `awk '{print $1}'` contains braces and `grep '&&'` contains an operator;
 * neither is shell syntax, and treating them as such would break lessons that
 * exist precisely to teach the difference.
 */
function unquotedOnly(source: string): string {
  let out = '';
  let quote: string | null = null;

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]!;
    if (char === '\\' && index + 1 < source.length) {
      out += '  ';
      index += 1;
      continue;
    }
    if (quote) {
      out += char === quote ? char : ' ';
      if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      out += char;
      continue;
    }
    out += char;
  }
  return out;
}

/**
 * Refuses a line that uses grammar this emulator does not implement.
 *
 * `${VAR}` is checked for before the brace rule, since it is supported and
 * would otherwise be caught by it.
 */
export function checkUnsupportedSyntax(line: string): void {
  const bare = unquotedOnly(line).replace(/\$\{\w+\}/g, ' ');

  for (const { pattern, what, hint } of UNSUPPORTED) {
    if (!pattern.test(bare)) continue;
    throw new UsageError(`bash: this sandbox does not support ${what}. ${hint}.`);
  }

  /*
   * A keyword is only a keyword in command position.
   *
   * Checking every word refused `cowsay done` and `echo then`, because `done`
   * and `then` are ordinary English before they are shell syntax — and a
   * lesson that has a cow say "done" is not writing a loop.
   */
  for (const segment of bare.split(/[;|]/)) {
    const first = segment.trim().split(/\s+/)[0] ?? '';
    const construct = KEYWORDS.get(first);
    if (construct === undefined) continue;
    throw new UsageError(
      `bash: this sandbox does not support ${construct}. It runs one command at a time.`,
    );
  }

  // `NAME=value` as the first word of a command. Bash would set a variable;
  // reporting "command not found" for it would be a wrong error, not a limit.
  for (const segment of splitTop(bare, ';')) {
    const first = segment.trim().split(/\s+/)[0] ?? '';
    if (/^[A-Za-z_]\w*=/.test(first)) {
      throw new UsageError(
        `bash: this sandbox does not support plain variable assignment. Use: export ${first}`,
      );
    }
  }
}

/** Splits a line into pipelines, recording how each is joined to the last. */
export function parseLine(line: string): PipelineStep[] {
  const trimmed = line.trim();
  if (trimmed === '' || trimmed.startsWith('#')) return [];

  checkUnsupportedSyntax(trimmed);

  const steps: PipelineStep[] = [];
  for (const segment of splitOperators(trimmed)) {
    const source = segment.source.trim();
    if (source.length === 0) {
      // `ls;` is a legal line with an empty tail. `ls &&` is not — bash waits
      // for the missing right-hand side, and here there is nothing to wait for.
      if (segment.connector === ';') continue;
      throw new UsageError(`bash: syntax error near unexpected token \`${segment.connector}'`);
    }
    steps.push({ pipeline: parsePipeline(source), connector: segment.connector });
  }
  return steps;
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

    /*
     * `2>&1` points one descriptor at whatever the other currently points at,
     * and takes no filename. Left unimplemented it parsed as a redirection
     * into a file named `&1`, and the error message vanished from both
     * streams — output silently destroyed, which is the worst of all outcomes.
     */
    if (!token.quoted && DUPLICATIONS.has(token.value)) {
      redirections.push({ operator: token.value as RedirectionOperator, target: '' });
      continue;
    }

    if (!token.quoted && REDIRECT_OPERATORS.has(token.value)) {
      const target = tokens[index + 1];
      if (!target) throw new UsageError('bash: syntax error near unexpected token `newline`');
      redirections.push({ operator: token.value as RedirectionOperator, target: target.value });
      index += 1;
      continue;
    }

    // Handle the common unspaced form, e.g. `echo hi >out.txt`.
    if (!token.quoted) {
      const match = /^(2>>|2>|&>|>>|>|<)(.+)$/.exec(token.value);
      if (match?.[1] && match[2]) {
        redirections.push({ operator: match[1] as RedirectionOperator, target: match[2] });
        continue;
      }
    }

    words.push(token);
  }

  return { tokens: words, redirections };
}

/** Splits on `;`, `&&` and `||`, respecting quotes. */
function splitOperators(source: string): { source: string; connector: Connector }[] {
  const parts: { source: string; connector: Connector }[] = [];
  let current = '';
  let connector: Connector = ';';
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

    const pair = source.slice(index, index + 2);
    if (pair === '&&' || pair === '||') {
      parts.push({ source: current, connector });
      current = '';
      connector = pair;
      index += 1;
      continue;
    }
    if (char === ';') {
      parts.push({ source: current, connector });
      current = '';
      connector = ';';
      continue;
    }
    current += char;
  }

  parts.push({ source: current, connector });
  return parts;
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
