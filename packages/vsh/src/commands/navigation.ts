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

function decorate(name: string, node: FsNode, classify: boolean): string {
  if (node.kind === 'directory') return ansi.directory(name) + (classify ? '/' : '');
  if (node.kind === 'symlink') return ansi.symlink(name) + (classify ? '@' : '');
  if (isExecutable(node)) return ansi.executable(name) + (classify ? '*' : '');
  return name;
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

const ls: CommandSpec = {
  name: 'ls',
  summary: 'list directory contents',
  synopsis: 'ls [-a] [-l] [-h] [-F] [-R] [FILE...]',
  run: (ctx): CommandResult => {
    const showHidden = hasFlag(ctx.flags, 'a', 'all');
    const long = hasFlag(ctx.flags, 'l');
    const human = hasFlag(ctx.flags, 'h', 'human-readable');
    const classify = hasFlag(ctx.flags, 'F', 'classify');
    const operands = ctx.args.length > 0 ? ctx.args : ['.'];

    const out: string[] = [];
    const errors: string[] = [];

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

      if (!isDirectory(node)) {
        out.push(long ? longFormat(operand, node, human) : decorate(operand, node, classify));
        continue;
      }

      if (operands.length > 1) {
        if (index > 0) out.push('');
        out.push(`${operand}:`);
      }

      let names: string[];
      try {
        names = ctx.fs.readDirectory(path, access(ctx, 'ls'));
      } catch (error) {
        errors.push(error instanceof Error ? error.message : String(error));
        continue;
      }
      if (!showHidden) names = names.filter((name) => !name.startsWith('.'));

      const entries: [string, FsNode][] = [];
      if (showHidden) {
        entries.push(['.', node]);
        const parent = ctx.fs.lookup(dirname(path));
        if (parent) entries.push(['..', parent]);
      }
      for (const name of names) {
        const child = node.children[name];
        if (child) entries.push([name, child]);
      }

      if (long) {
        out.push(`total ${entries.length * 4}`);
        for (const [name, child] of entries) out.push(longFormat(name, child, human));
      } else {
        out.push(entries.map(([name, child]) => decorate(name, child, classify)).join('  '));
      }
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
    out.push('', `${directories} directories, ${files} files`);
    return lines(out);
  },
};

const find: CommandSpec = {
  name: 'find',
  summary: 'search a directory tree by name, type or permission',
  synopsis: 'find [PATH] [-name PATTERN] [-type f|d|l] [-perm MODE]',
  run: (ctx) => {
    const start = pathOf(ctx, ctx.args[0] ?? '.');
    const named = valueAfter(ctx.argv, '-name');
    const type = valueAfter(ctx.argv, '-type');
    const perm = valueAfter(ctx.argv, '-perm');
    const nameRegex = named ? globToRegExp(named) : null;

    const results: string[] = [];
    for (const { path, node } of ctx.fs.walk(start, access(ctx, 'find'))) {
      if (nameRegex && !nameRegex.test(basename(path))) continue;
      if (type && kindLetter(node) !== type) continue;
      if (perm && !matchesPerm(node.mode, perm)) continue;
      results.push(path);
    }

    // Relative start paths produce relative results, as GNU find does.
    const relative = !isAbsolute(ctx.args[0] ?? '.');
    const rendered = relative
      ? results.map((path) =>
          path === ctx.session.cwd ? '.' : `.${path.slice(ctx.session.cwd.length)}`,
        )
      : results;

    return lines(rendered);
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
