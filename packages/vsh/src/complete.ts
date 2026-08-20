/**
 * Tab completion.
 *
 * The single biggest quality-of-life feature a shell has, and the one a
 * beginner benefits from most: it removes typos, teaches what exists, and makes
 * long paths cost two keystrokes instead of twenty.
 *
 * Pure, like everything else here — it takes a line and a session and returns
 * what the shell would do. The terminal decides how to draw it.
 */

import { listCommands } from './commands/index';
import type { FileSystem } from './fs/filesystem';
import { isDirectory } from './fs/node';
import { resolve } from './fs/path';
import type { ShellSession } from './types';

export interface Completion {
  /**
   * The line as it should look afterwards.
   *
   * Unchanged when there is nothing to add, which is how the terminal knows to
   * show the candidate list instead.
   */
  line: string;
  /** Every possible match. Shown to the learner when the line cannot advance. */
  candidates: string[];
}

/** The word Tab was pressed inside, and where it starts. */
function currentWord(line: string): { word: string; start: number } {
  // Completion acts on the last space-separated word. Quoting is a Course 2
  // topic, and treating a quoted string as one word here would imply support
  // the rest of the engine does not yet have.
  const start = line.lastIndexOf(' ') + 1;
  return { word: line.slice(start), start };
}

/** The longest string every candidate begins with. */
function commonPrefix(values: string[]): string {
  if (values.length === 0) return '';
  let prefix = values[0]!;
  for (const value of values.slice(1)) {
    while (!value.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

/**
 * Splits a partial path into the directory to search and the fragment to match.
 *
 * `/var/lo` searches `/var` for names starting with `lo`. `no` searches the
 * working directory for names starting with `no`.
 */
function splitPath(word: string): { directory: string; fragment: string } {
  const cut = word.lastIndexOf('/');
  if (cut === -1) return { directory: '', fragment: word };
  return { directory: word.slice(0, cut + 1), fragment: word.slice(cut + 1) };
}

function completePaths(
  word: string,
  fs: FileSystem,
  session: ShellSession,
): { matches: string[]; fragment: string; directory: string } {
  const { directory, fragment } = splitPath(word);

  // An empty directory part means "here", which is what `.` resolves to.
  const searchIn = resolve(session.cwd, directory === '' ? '.' : directory, session.user.home);

  let names: string[];
  try {
    names = fs.readDirectory(searchIn);
  } catch {
    // An unreadable or missing directory completes to nothing, exactly as a
    // real shell does. Tab is never an error.
    return { matches: [], fragment, directory };
  }

  const matches = names
    .filter((name) => name.startsWith(fragment))
    // Hidden files stay hidden unless the fragment asks for them, or `ls -a`
    // would be pointless and every Tab in a home directory would be noise.
    .filter((name) => !name.startsWith('.') || fragment.startsWith('.'))
    .sort();

  return { matches, fragment, directory };
}

/**
 * Decorates a single match the way a shell does.
 *
 * A directory gets a trailing slash so the next Tab continues into it. Anything
 * else gets a space, because the word is finished.
 */
function decorate(name: string, directory: string, fs: FileSystem, session: ShellSession): string {
  const full = resolve(session.cwd, `${directory}${name}`, session.user.home);
  try {
    const node = fs.lookup(full);
    if (node && isDirectory(node)) return `${name}/`;
  } catch {
    /* fall through to the plain form */
  }
  return `${name} `;
}

/**
 * What pressing Tab should do.
 *
 * The first word of a line completes against command names; every later word
 * completes against paths. That mirrors bash and, more usefully, matches what a
 * learner is trying to do at each position.
 */
export function complete(line: string, fs: FileSystem, session: ShellSession): Completion {
  const { word, start } = currentWord(line);
  const before = line.slice(0, start);
  const isFirstWord = before.trim() === '';

  if (isFirstWord) {
    const matches = listCommands().filter((name) => name.startsWith(word));
    if (matches.length === 0) return { line, candidates: [] };
    if (matches.length === 1) return { line: `${before}${matches[0]!} `, candidates: matches };

    const prefix = commonPrefix(matches);
    // Only redraw the line if Tab actually made progress; otherwise the
    // terminal shows the candidates instead.
    return { line: prefix.length > word.length ? `${before}${prefix}` : line, candidates: matches };
  }

  const { matches, fragment, directory } = completePaths(word, fs, session);
  if (matches.length === 0) return { line, candidates: [] };

  if (matches.length === 1) {
    const only = matches[0]!;
    return {
      line: `${before}${directory}${decorate(only, directory, fs, session)}`,
      candidates: matches,
    };
  }

  const prefix = commonPrefix(matches);
  return {
    line: prefix.length > fragment.length ? `${before}${directory}${prefix}` : line,
    candidates: matches,
  };
}
