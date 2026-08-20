/**
 * Getting around the filesystem: pwd, cd, ls, tree, find, which.
 */

import * as ansi from '../ansi';
import { UsageError } from '../errors';
import { isDirectory, isExecutableNodeGuard, sizeOf } from './guards';
import { formatModeString, isExecutable } from '../fs/permissions';
import { basename, dirname, isAbsolute } from '../fs/path';
import { globToRegExp } from '../parser/glob';
import { hasFlag } from '../parser/flags';
import { compareNames } from '../collate';
import type { CommandResult, CommandSpec, FsNode } from '../types';
import {
  access,
  fail,
  formatTimestamp,
  humanSize,
  lines,
  ok,
  padEnd,
  padStart,
  pathOf,
  OK,
} from './helpers';

const pwd: CommandSpec = {
  name: 'pwd',
  summary: 'print the full path of the current directory',
  synopsis: 'pwd',
  run: (ctx) => ok(`${ctx.session.cwd}\n`),
};

const cd: CommandSpec = {
  name: 'cd',
  summary: 'change the current directory',
  synopsis: 'cd [DIRECTORY]',
  // `cd -` is an operand, not a flag: a bare `-` never reaches flag parsing.
  run: (ctx) => {
    const operand = ctx.args[0] ?? '~';
    // `cd -` returns to the previous directory, stored in $OLDPWD.
    const target = operand === '-' ? (ctx.session.env.OLDPWD ?? ctx.session.cwd) : operand;
    const path = pathOf(ctx, target);
    const node = ctx.fs.lookup(path, access(ctx, 'cd'));

    if (!node) return fail(`bash: cd: ${operand}: No such file or directory`);
    if (!isDirectory(node)) return fail(`bash: cd: ${operand}: Not a directory`);

    ctx.session.env.OLDPWD = ctx.session.cwd;
    ctx.session.cwd = path;
    return operand === '-' ? ok(`${path}\n`) : OK;
  },
};

/** The `-F` marker for a node: `/`, `@`, `*` or nothing. */
function suffixOf(node: FsNode, classify: boolean): string {
  if (!classify) return '';
  if (node.kind === 'directory') return '/';
  if (node.kind === 'symlink') return '@';
  return isExecutable(node) ? '*' : '';
}

function decorate(name: string, node: FsNode, classify: boolean): string {
  const suffix = suffixOf(node, classify);
  if (node.kind === 'directory') return ansi.directory(name) + suffix;
  if (node.kind === 'symlink') return ansi.symlink(name) + suffix;
  if (isExecutable(node)) return ansi.executable(name) + suffix;
  return name + suffix;
}

function longFormat(name: string, node: FsNode, human: boolean): string {
  const size = human ? humanSize(sizeOf(node)) : String(sizeOf(node));
  const target = node.kind === 'symlink' ? ` -> ${node.target}` : '';
  return [
    formatModeString(node),
    padStart(node.kind === 'directory' ? '2' : '1', 2),
    padEnd(node.owner, 9),
    padEnd(node.group, 9),
    padStart(size, 6),
    formatTimestamp(node.mtime),
    decorate(name, node, false) + target,
  ].join(' ');
}

/**
 * What `ls -l` prints on its first line.
 *
 * The number is disk blocks in 1K units, not a file count — a 16K log counts
 * as 16, not as 1. This was `entries.length * 4`, which happened to look
 * plausible for a directory of small files and was wrong for every other one.
 */
function totalBlocks(entries: readonly [string, FsNode][]): number {
  return entries.reduce((total, [, node]) => total + Math.ceil(sizeOf(node) / 4096) * 4, 0);
}

/** The width `ls` assumes when it cannot ask the terminal. */
const TERMINAL_WIDTH = 80;

/**
 * Lays names out the way `ls` does on a screen: down the first column, then
 * across, in as many columns as fit in eighty characters.
 *
 * This used to join every name with two spaces onto one line, which no
 * terminal has ever shown — `ls /` came out as a 130-character line. It also
 * blocked the transcript gate from covering the early chapters, because their
 * hand-written listings were wrapped and the emulator's were not.
 *
 * `plain` carries the names without colour, since escape codes have width on
 * the wire and none on the screen.
 */
function columnate(plain: readonly string[], decorated: readonly string[]): string[] {
  if (plain.length === 0) return [];

  /** The width of each column for a given number of rows, or null if too wide. */
  const layout = (rows: number): number[] | null => {
    const columns = Math.ceil(plain.length / rows);
    const widths: number[] = [];
    for (let column = 0; column < columns; column += 1) {
      let width = 0;
      for (let row = 0; row < rows; row += 1) {
        const index = column * rows + row;
        if (index < plain.length) width = Math.max(width, plain[index]!.length);
      }
      widths.push(width);
    }
    // Two spaces between columns; the last one is not padded.
    const total = widths.reduce((sum, width) => sum + width + 2, 0) - 2;
    return total <= TERMINAL_WIDTH ? widths : null;
  };

  /*
   * Fewest rows that fit. Each column is sized to its own longest name rather
   * than to the longest name overall — the difference is not cosmetic: sizing
   * every column to the global maximum wrapped `ls /usr/bin` onto two rows
   * where a real terminal shows one, and the lesson quoting it was right.
   */
  let widths: number[] | null = null;
  let rows = 1;
  for (; rows <= plain.length; rows += 1) {
    widths = layout(rows);
    if (widths) break;
  }
  // Nothing fits: one name per line, as `ls` does with a very long name.
  if (!widths) return [...decorated];

  const columns = widths.length;
  const out: string[] = [];
  for (let row = 0; row < rows; row += 1) {
    const cells: string[] = [];
    for (let column = 0; column < columns; column += 1) {
      // Column-major: the first column holds the first `rows` names.
      const index = column * rows + row;
      if (index >= plain.length) continue;
      const isLastInRow = index + rows >= plain.length;
      const padding = isLastInRow ? '' : ' '.repeat(widths[column]! - plain[index]!.length);
      cells.push(decorated[index]! + padding);
    }
    out.push(cells.join('  '));
  }
  return out;
}

const ls: CommandSpec = {
  name: 'ls',
  summary: 'list directory contents',
  synopsis: 'ls [-a] [-A] [-d] [-l] [-h] [-F] [-R] [-r] [-t] [-S] [-1] [FILE...]',
  knownFlags: ['a', 'A', 'l', 'h', 'F', 'd', 'R', 'r', 't', 'S', '1', 'C'],
  knownLongFlags: [
    'all',
    'almost-all',
    'human-readable',
    'classify',
    'directory',
    'recursive',
    'reverse',
  ],
  run: (ctx): CommandResult => {
    const showAll = hasFlag(ctx.flags, 'a', 'all');
    // -A is -a without `.` and `..`. It was accepted and ignored, so the stock
    // `la` alias — which is literally `ls -A` — hid every dotfile it exists to
    // show, and six lessons asked the learner to run it.
    const almostAll = hasFlag(ctx.flags, 'A', 'almost-all');
    const showHidden = showAll || almostAll;
    const long = hasFlag(ctx.flags, 'l');
    const human = hasFlag(ctx.flags, 'h', 'human-readable');
    const classify = hasFlag(ctx.flags, 'F', 'classify');
    // -d lists the directory itself rather than what is inside it. Chapter 6
    // needs it: deleting a file is a write to its *directory*, and `ls -ld`
    // is the only way to see that directory's own permissions.
    const directoryItself = hasFlag(ctx.flags, 'd', 'directory');
    const recursive = hasFlag(ctx.flags, 'R', 'recursive') && !directoryItself;
    const reverse = hasFlag(ctx.flags, 'r', 'reverse');
    const byTime = hasFlag(ctx.flags, 't');
    const bySize = hasFlag(ctx.flags, 'S');
    const onePerLine = hasFlag(ctx.flags, '1');
    const operands = ctx.args.length > 0 ? ctx.args : ['.'];

    const out: string[] = [];
    const errors: string[] = [];

    /** Name order, then whichever sort was asked for. -t and -S both descend. */
    const order = (entries: [string, FsNode][]): [string, FsNode][] => {
      const sorted = [...entries].sort(([a], [b]) => compareNames(a, b));
      if (byTime) sorted.sort(([, a], [, b]) => b.mtime - a.mtime);
      else if (bySize) sorted.sort(([, a], [, b]) => sizeOf(b) - sizeOf(a));
      if (reverse) sorted.reverse();
      return sorted;
    };

    const listDirectory = (path: string, label: string, heading: boolean): void => {
      let names: string[];
      try {
        names = ctx.fs.readDirectory(path, access(ctx, 'ls'));
      } catch (error) {
        errors.push(error instanceof Error ? error.message : String(error));
        return;
      }
      const node = ctx.fs.lookup(path, access(ctx, 'ls'));
      if (!node || !isDirectory(node)) return;
      if (!showHidden) names = names.filter((name) => !name.startsWith('.'));

      const entries: [string, FsNode][] = [];
      // `.` and `..` are what separates -a from -A, and they sort first.
      if (showAll) {
        entries.push(['.', node]);
        const parent = ctx.fs.lookup(dirname(path));
        if (parent) entries.push(['..', parent]);
      }
      for (const name of names) {
        const child = node.children[name];
        if (child) entries.push([name, child]);
      }
      const ordered = order(entries);

      if (heading) out.push(`${label}:`);
      if (long) {
        out.push(`total ${totalBlocks(ordered)}`);
        for (const [name, child] of ordered) out.push(longFormat(name, child, human));
      } else {
        // Columns for a screen, one name per line for anything else. That is
        // what makes `ls | wc -l` count files rather than report 1.
        const rendered = ordered.map(([name, child]) => decorate(name, child, classify));
        if (ctx.stdoutIsTerminal && !onePerLine) {
          const plain = ordered.map(([name, child]) => name + suffixOf(child, classify));
          out.push(...columnate(plain, rendered));
        } else out.push(...rendered);
      }

      if (!recursive) return;
      for (const [name, child] of ordered) {
        if (!isDirectory(child) || name === '.' || name === '..') continue;
        out.push('');
        listDirectory(`${path === '/' ? '' : path}/${name}`, `${label}/${name}`, true);
      }
    };

    for (const [index, operand] of operands.entries()) {
      const path = pathOf(ctx, operand);
      let node: FsNode | null;
      try {
        node = ctx.fs.lookup(path, access(ctx, 'ls'));
      } catch (error) {
        errors.push(error instanceof Error ? error.message : String(error));
        continue;
      }
      if (!node) {
        errors.push(`ls: cannot access '${operand}': No such file or directory`);
        continue;
      }

      if (!isDirectory(node) || directoryItself) {
        out.push(long ? longFormat(operand, node, human) : decorate(operand, node, classify));
        continue;
      }

      const heading = operands.length > 1 || recursive;
      if (index > 0) out.push('');
      listDirectory(path, operand, heading);
    }

    const result = lines(out);
    return errors.length > 0
      ? { stdout: result.stdout, stderr: `${errors.join('\n')}\n`, code: 2 }
      : result;
  },
};

const tree: CommandSpec = {
  name: 'tree',
  summary: 'show a directory as an indented tree',
  synopsis: 'tree [-a] [-L DEPTH] [DIRECTORY]',
  valueFlags: ['L'],
  knownFlags: ['a', 'L'],
  run: (ctx) => {
    const start = pathOf(ctx, ctx.args[0] ?? '.');
    const maxDepth = Number.parseInt(ctx.flags.values.L ?? '3', 10);
    const showHidden = hasFlag(ctx.flags, 'a');
    const root = ctx.fs.lookup(start, access(ctx, 'tree'));
    if (!root) return fail(`tree: ${ctx.args[0] ?? '.'}: No such file or directory`);
    if (!isDirectory(root)) return fail(`tree: ${ctx.args[0] ?? '.'}: Not a directory`);

    const out = [ctx.args[0] ?? '.'];
    let directories = 0;
    let files = 0;

    const walk = (node: FsNode, prefix: string, depth: number): void => {
      if (!isDirectory(node) || depth > maxDepth) return;
      const names = Object.keys(node.children)
        .filter((name) => showHidden || !name.startsWith('.'))
        .sort((a, b) => a.localeCompare(b, 'en'));

      names.forEach((name, index) => {
        const child = node.children[name];
        if (!child) return;
        const isLast = index === names.length - 1;
        out.push(`${prefix}${isLast ? '└── ' : '├── '}${decorate(name, child, false)}`);
        if (child.kind === 'directory') {
          directories += 1;
          walk(child, `${prefix}${isLast ? '    ' : '│   '}`, depth + 1);
        } else {
          files += 1;
        }
      });
    };

    walk(root, '', 1);
    // Real tree pluralises both counts: "1 directory, 2 files".
    const directoryWord = directories === 1 ? 'directory' : 'directories';
    const fileWord = files === 1 ? 'file' : 'files';
    out.push('', `${directories} ${directoryWord}, ${files} ${fileWord}`);
    return lines(out);
  },
};

/** `find` tests that take a value, so the value is not mistaken for a path. */
const VALUE_TESTS = new Set(['-name', '-type', '-perm']);

/** Every test this `find` implements. Anything else is refused by name. */
const KNOWN_TESTS = new Set([...VALUE_TESTS]);

const find: CommandSpec = {
  name: 'find',
  summary: 'search a directory tree by name, type or permission',
  synopsis: 'find [PATH] [-name PATTERN] [-type f|d|l] [-perm MODE]',
  // find writes its tests as `-name`, which is not a flag; it validates its
  // own expression below rather than letting the flag parser see it.
  ownArgv: true,
  run: (ctx) => {
    const named = valueAfter(ctx.argv, '-name');
    const type = valueAfter(ctx.argv, '-type');
    const perm = valueAfter(ctx.argv, '-perm');
    const nameRegex = named ? globToRegExp(named) : null;

    /*
     * Paths come first, then the expression. A bare word appearing after the
     * expression has started is what an unquoted `find . -name *.txt` turns
     * into once the shell has expanded it to several names — and GNU refuses
     * rather than guessing, which is the whole point of the lesson that
     * teaches the quotes.
     */
    const paths: string[] = [];
    let inExpression = false;
    for (let index = 0; index < ctx.argv.length; index += 1) {
      const token = ctx.argv[index]!;
      if (token.startsWith('-')) {
        inExpression = true;
        // A test this emulator does not implement is named and refused. It
        // used to be skipped, so `find . -mtime -1` quietly returned the whole
        // tree — an answer that looks like a search and is not one.
        if (!KNOWN_TESTS.has(token)) {
          return fail(`find: unknown predicate \`${token}'`, 1);
        }
        if (VALUE_TESTS.has(token)) index += 1;
        continue;
      }
      if (inExpression) return fail(`find: paths must precede expression: '${token}'`, 1);
      paths.push(token);
    }

    const operand = paths[0] ?? '.';
    const start = pathOf(ctx, operand);

    if (!ctx.fs.exists(start)) {
      return fail(`find: '${operand}': No such file or directory`, 1);
    }

    const results: string[] = [];
    const errors: string[] = [];
    for (const { path, node, denied } of ctx.fs.walk(start, access(ctx, 'find'))) {
      if (denied) errors.push(`find: '${render(path)}': Permission denied`);
      if (nameRegex && !nameRegex.test(basename(path))) continue;
      if (type && kindLetter(node) !== type) continue;
      if (perm && !matchesPerm(node.mode, perm)) continue;
      results.push(path);
    }

    /*
     * Relative start paths produce relative results, as GNU find does.
     *
     * `~` counts as absolute: a real shell replaces it with the home path
     * before `find` ever runs, so `find ~ -name x` must report full paths.
     * This tokenizer keeps the tilde, so the check is made here.
     */
    function render(path: string): string {
      if (isAbsolute(operand) || operand.startsWith('~')) return path;
      if (path === ctx.session.cwd) return '.';
      return `.${path.slice(ctx.session.cwd.length)}`;
    }

    const out = lines(results.map(render));
    if (errors.length === 0) return out;
    return { stdout: out.stdout, stderr: `${errors.join('\n')}\n`, code: 1 };
  },
};

function kindLetter(node: FsNode): string {
  if (node.kind === 'directory') return 'd';
  if (node.kind === 'symlink') return 'l';
  return 'f';
}

/** `-perm -4000` means "has at least these bits", the setuid-hunting idiom. */
function matchesPerm(mode: string, wanted: string): boolean {
  if (wanted.startsWith('-') || wanted.startsWith('/')) {
    const target = Number.parseInt(wanted.slice(1), 8);
    const actual = Number.parseInt(mode, 8);
    return (actual & target) === target;
  }
  return Number.parseInt(mode, 8) === Number.parseInt(wanted, 8);
}

function valueAfter(argv: readonly string[], flag: string): string | undefined {
  const index = argv.indexOf(flag);
  return index === -1 ? undefined : argv[index + 1];
}

const which: CommandSpec = {
  name: 'which',
  summary: 'show the full path of a command',
  synopsis: 'which COMMAND...',
  run: (ctx) => {
    if (ctx.args.length === 0) throw new UsageError('usage: which COMMAND');
    const directories = (ctx.session.env.PATH ?? '').split(':').filter(Boolean);
    const found: string[] = [];
    let missing = false;

    for (const name of ctx.args) {
      const hit = directories
        .map((directory) => `${directory}/${name}`)
        .find((candidate) => {
          const node = ctx.fs.lookup(candidate);
          return node !== null && isExecutableNodeGuard(node);
        });
      if (hit) found.push(hit);
      else missing = true;
    }

    const result = lines(found);
    return missing ? { ...result, code: 1 } : result;
  },
};

export const navigationCommands: CommandSpec[] = [pwd, cd, ls, tree, find, which];
