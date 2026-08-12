/**
 * POSIX path arithmetic.
 *
 * Deliberately independent of Node's `path` module so the package runs
 * unchanged in the browser and always uses POSIX rules regardless of host OS.
 */

export const SEPARATOR = '/';
export const ROOT = '/';

/** Splits a path into its non-empty segments. */
export function segments(path: string): string[] {
  return path.split(SEPARATOR).filter((segment) => segment.length > 0);
}

export function isAbsolute(path: string): boolean {
  return path.startsWith(SEPARATOR);
}

/** Joins segments into an absolute path, collapsing `.` and `..`. */
export function join(...parts: string[]): string {
  return normalize(parts.join(SEPARATOR));
}

/**
 * Collapses `.`, `..` and duplicate separators.
 *
 * `..` at the root is a no-op, matching kernel behaviour: `cd /..` stays at `/`.
 */
export function normalize(path: string): string {
  const resolved: string[] = [];
  for (const segment of segments(path)) {
    if (segment === '.') continue;
    if (segment === '..') {
      resolved.pop();
      continue;
    }
    resolved.push(segment);
  }
  return ROOT + resolved.join(SEPARATOR);
}

/**
 * Resolves `input` against `cwd`, expanding a leading `~` to `home`.
 *
 * Always returns an absolute, normalised path.
 */
export function resolve(cwd: string, input: string, home: string): string {
  if (input === '' || input === '.') return normalize(cwd);
  if (input === '~') return normalize(home);
  if (input.startsWith('~/')) return normalize(`${home}/${input.slice(2)}`);
  if (isAbsolute(input)) return normalize(input);
  return normalize(`${cwd}/${input}`);
}

/** The parent of a path. The parent of `/` is `/`. */
export function dirname(path: string): string {
  const parts = segments(path);
  parts.pop();
  return ROOT + parts.join(SEPARATOR);
}

/** The final component of a path. The basename of `/` is `/`. */
export function basename(path: string): string {
  const parts = segments(path);
  return parts.at(-1) ?? ROOT;
}

/**
 * Replaces a leading home directory with `~`, the way a shell prompt does.
 */
export function contractHome(path: string, home: string): string {
  if (path === home) return '~';
  if (path.startsWith(`${home}/`)) return `~${path.slice(home.length)}`;
  return path;
}

/** True when `child` is `parent` or lies beneath it. */
export function isWithin(parent: string, child: string): boolean {
  const p = normalize(parent);
  const c = normalize(child);
  return c === p || c.startsWith(p === ROOT ? ROOT : `${p}/`);
}
