/**
 * Small utilities shared by command implementations.
 */

import { resolve } from '../fs/path';
import type { CommandContext, CommandResult } from '../types';

export const OK: CommandResult = { stdout: '', stderr: '', code: 0 };

export function ok(stdout = ''): CommandResult {
  return { stdout, stderr: '', code: 0 };
}

export function fail(stderr: string, code = 1): CommandResult {
  return { stdout: '', stderr: stderr.endsWith('\n') ? stderr : `${stderr}\n`, code };
}

/** Joins lines and guarantees exactly one trailing newline when non-empty. */
export function lines(values: readonly string[]): CommandResult {
  if (values.length === 0) return OK;
  return ok(`${values.join('\n')}\n`);
}

/** Splits stream content into lines, dropping a single trailing newline. */
export function toLines(content: string): string[] {
  if (content === '') return [];
  const withoutTrailing = content.endsWith('\n') ? content.slice(0, -1) : content;
  return withoutTrailing.split('\n');
}

/** Resolves an operand against the session's cwd and home. */
export function pathOf(ctx: CommandContext, operand: string): string {
  return resolve(ctx.session.cwd, operand, ctx.session.user.home);
}

/** The access options every filesystem call in a command should pass. */
export function access(ctx: CommandContext, command: string) {
  return {
    user: ctx.session.user,
    elevated: ctx.session.elevated,
    command,
  };
}

/**
 * Reads the command's input: named file operands if present, otherwise stdin.
 * Returns `null` for a file that could not be read, having recorded the error.
 */
export function readOperands(
  ctx: CommandContext,
  command: string,
): { content: string; label: string }[] {
  if (ctx.args.length === 0) return [{ content: ctx.stdin, label: '' }];
  return ctx.args.map((operand) => ({
    content: ctx.fs.readFile(pathOf(ctx, operand), access(ctx, command)),
    label: operand,
  }));
}

/** Right-pads for column output without pulling in a formatting dependency. */
export function padEnd(value: string, width: number): string {
  return value.length >= width ? value : value + ' '.repeat(width - value.length);
}

export function padStart(value: string, width: number): string {
  return value.length >= width ? value : ' '.repeat(width - value.length) + value;
}

/** Formats an mtime the way `ls -l` does for recent files. */
export function formatTimestamp(mtime: number): string {
  const date = new Date(mtime);
  const month = date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const day = padStart(String(date.getUTCDate()), 2);
  const hours = padStart(String(date.getUTCHours()), 2).replace(' ', '0');
  const minutes = padStart(String(date.getUTCMinutes()), 2).replace(' ', '0');
  return `${month} ${day} ${hours}:${minutes}`;
}

export function humanSize(bytes: number): string {
  if (bytes < 1024) return String(bytes);
  const units = ['K', 'M', 'G'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)}${units[unit]}`;
}

/**
 * Builds a RegExp from a user-supplied pattern, converting an invalid pattern
 * into a shell-style error instead of a thrown SyntaxError.
 */
export function compilePattern(pattern: string, flags: string): RegExp | null {
  try {
    return new RegExp(pattern, flags);
  } catch {
    return null;
  }
}
