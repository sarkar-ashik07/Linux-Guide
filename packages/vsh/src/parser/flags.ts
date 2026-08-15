/**
 * getopt-style flag extraction.
 *
 * Commands declare which flags take a value (`valueFlags`), so `head -n 5 file`
 * parses correctly without every command hand-rolling its own argv loop.
 */

import type { CommandSpec, ParsedFlags } from '../types';

export interface FlagParseResult {
  flags: ParsedFlags;
  operands: string[];
}

/**
 * The two flags every command answers, handled centrally by the shell.
 *
 * They are excluded from validation so a command does not have to list them.
 */
const UNIVERSAL_LONG = new Set(['help', 'version']);

/**
 * `ls` and `grep` document exit 2 for a usage error; most coreutils use 1.
 * Beginners are told to read the exit code, so it has to be the real one.
 */
const USAGE_EXIT_2 = new Set(['ls', 'grep', 'find']);

/**
 * Refuses any flag the command does not implement.
 *
 * Returns the GNU refusal, or `null` when every flag given is supported. This
 * is the guard that stops an unimplemented flag from becoming a wrong answer:
 * being unable to do something is fine, appearing to do it is not.
 */
export function rejectUnknownFlags(
  command: CommandSpec,
  flags: ParsedFlags,
): { message: string; code: number } | null {
  const known = new Set(command.knownFlags ?? []);
  const knownLong = new Set(command.knownLongFlags ?? []);
  const code = USAGE_EXIT_2.has(command.name) ? 2 : 1;

  for (const letter of Object.keys(flags.short)) {
    if (known.has(letter)) continue;
    return {
      message:
        `${command.name}: invalid option -- '${letter}'\n` +
        `Try '${command.name} --help' for more information.`,
      code,
    };
  }

  for (const name of Object.keys(flags.long)) {
    if (knownLong.has(name) || UNIVERSAL_LONG.has(name)) continue;
    return {
      message:
        `${command.name}: unrecognized option '--${name}'\n` +
        `Try '${command.name} --help' for more information.`,
      code,
    };
  }

  return null;
}

export function parseFlags(argv: string[], valueFlags: readonly string[] = []): FlagParseResult {
  const flags: ParsedFlags = { short: {}, long: {}, values: {} };
  const operands: string[] = [];
  let optionsEnded = false;

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index]!;

    if (optionsEnded) {
      operands.push(argument);
      continue;
    }

    // `--` ends option parsing, so `rm -- -weird-file` works.
    if (argument === '--') {
      optionsEnded = true;
      continue;
    }

    // A bare `-` is stdin, not a flag.
    if (argument === '-' || !argument.startsWith('-')) {
      operands.push(argument);
      continue;
    }

    if (argument.startsWith('--')) {
      const body = argument.slice(2);
      const equals = body.indexOf('=');
      if (equals === -1) flags.long[body] = true;
      else flags.long[body.slice(0, equals)] = body.slice(equals + 1);
      continue;
    }

    // Numeric shorthand such as `head -20`, but only where a count is what a
    // number could mean. Reading it unconditionally swallowed `ls -1`, which
    // is a flag in its own right and nothing to do with counting.
    if (/^-\d+$/.test(argument) && valueFlags.includes('n')) {
      flags.values.n = argument.slice(1);
      continue;
    }

    const letters = argument.slice(1).split('');
    for (let position = 0; position < letters.length; position += 1) {
      const letter = letters[position]!;
      flags.short[letter] = true;

      if (!valueFlags.includes(letter)) continue;

      // Value may be attached (`-d,`) or the next argv entry (`-d ,`).
      const attached = letters.slice(position + 1).join('');
      if (attached.length > 0) {
        flags.values[letter] = attached;
        position = letters.length;
      } else if (index + 1 < argv.length) {
        index += 1;
        flags.values[letter] = argv[index]!;
      }
    }
  }

  return { flags, operands };
}

export function hasFlag(flags: ParsedFlags, short: string, long?: string): boolean {
  if (flags.short[short] === true) return true;
  return long !== undefined && flags.long[long] !== undefined;
}

export function flagValue(flags: ParsedFlags, short: string, fallback: string): string {
  return flags.values[short] ?? fallback;
}

export function numericFlag(flags: ParsedFlags, short: string, fallback: number): number {
  const raw = flags.values[short];
  if (raw === undefined) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}
