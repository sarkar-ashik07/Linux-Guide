/**
 * Pathname expansion.
 *
 * Only the three constructs a beginner actually meets: `*`, `?` and `[abc]`.
 * Globbing is done by the shell before a command runs — a point worth teaching,
 * since it explains why `ls *.txt` shows "no such file" when nothing matches.
 */

import type { FileSystem } from '../fs/filesystem';
import { isDirectory } from '../fs/node';
import { basename, dirname, resolve } from '../fs/path';
import { compareNames } from '../collate';

const GLOB_CHARS = /[*?[]/;

export function isGlob(pattern: string): boolean {
  return GLOB_CHARS.test(pattern);
}

/** Compiles a glob into an anchored regular expression. */
export function globToRegExp(pattern: string): RegExp {
  let source = '';
  for (let index = 0; index < pattern.length; index += 1) {
    const char = pattern[index]!;
    if (char === '*') {
      source += '[^/]*';
    } else if (char === '?') {
      source += '[^/]';
    } else if (char === '[') {
      const close = pattern.indexOf(']', index);
      if (close === -1) {
        source += '\\[';
      } else {
        const body = pattern.slice(index + 1, close);
        const negated = body.startsWith('!') || body.startsWith('^');
        source += `[${negated ? '^' : ''}${body.slice(negated ? 1 : 0).replace(/\\/g, '\\\\')}]`;
        index = close;
      }
    } else {
      source += char.replace(/[.+^${}()|\\]/g, '\\$&');
    }
  }
  return new RegExp(`^${source}$`);
}

/**
 * Expands one operand against the filesystem.
 *
 * When nothing matches, the pattern is returned unchanged — bash's default
 * behaviour, and the reason an unmatched glob produces a confusing error from
 * the command rather than from the shell.
 */
export function expandGlob(fs: FileSystem, pattern: string, cwd: string, home: string): string[] {
  if (!isGlob(pattern)) return [pattern];

  const absolute = resolve(cwd, pattern, home);
  const parentPath = dirname(absolute);
  const namePattern = basename(absolute);

  let parent;
  try {
    parent = fs.lookup(parentPath);
  } catch {
    return [pattern];
  }
  if (!parent || !isDirectory(parent)) return [pattern];

  const regex = globToRegExp(namePattern);
  const matches = Object.keys(parent.children)
    .filter((name) => !name.startsWith('.') && regex.test(name))
    .sort(compareNames);

  if (matches.length === 0) return [pattern];

  const slash = pattern.lastIndexOf('/');
  const prefix = slash === -1 ? '' : pattern.slice(0, slash + 1);
  return matches.map((name) => `${prefix}${name}`);
}

export function expandAll(
  fs: FileSystem,
  operands: readonly { value: string; quoted: boolean }[],
  cwd: string,
  home: string,
): string[] {
  return operands.flatMap((token) =>
    token.quoted ? [token.value] : expandGlob(fs, token.value, cwd, home),
  );
}
