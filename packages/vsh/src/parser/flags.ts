/**
 * getopt-style flag extraction.
 *
 * Commands declare which flags take a value (`valueFlags`), so `head -n 5 file`
 * parses correctly without every command hand-rolling its own argv loop.
 */

import type { ParsedFlags } from '../types';

export interface FlagParseResult {
  flags: ParsedFlags;
  operands: string[];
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

    // Numeric shorthand such as `head -20`.
    if (/^-\d+$/.test(argument)) {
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
