/**
 * Creating and changing things: mkdir, rmdir, touch, rm, cp, mv, ln.
 */

import { UsageError } from '../errors';
import { createSymlink } from '../fs/node';
import { basename } from '../fs/path';
import { hasFlag } from '../parser/flags';
import type { CommandSpec } from '../types';
import { isDirectory } from './guards';
import { access, fail, OK, pathOf } from './helpers';

/** Applies an operation to every operand, collecting rather than aborting on error. */
function forEachOperand(
  operands: readonly string[],
  command: string,
  apply: (operand: string) => void,
): { stderr: string; code: number } {
  const errors: string[] = [];
  for (const operand of operands) {
    try {
      apply(operand);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : `${command}: ${String(error)}`);
    }
  }
  return errors.length > 0
    ? { stderr: `${errors.join('\n')}\n`, code: 1 }
    : { stderr: '', code: 0 };
}

const mkdir: CommandSpec = {
  name: 'mkdir',
  summary: 'create a directory',
  synopsis: 'mkdir [-p] DIRECTORY...',
  run: (ctx) => {
    if (ctx.args.length === 0) throw new UsageError('mkdir: missing operand');
    const recursive = hasFlag(ctx.flags, 'p', 'parents');
    const outcome = forEachOperand(ctx.args, 'mkdir', (operand) => {
      ctx.fs.makeDirectory(pathOf(ctx, operand), { ...access(ctx, 'mkdir'), recursive });
    });
    return { stdout: '', ...outcome };
  },
};

const rmdir: CommandSpec = {
  name: 'rmdir',
  summary: 'remove an empty directory',
  synopsis: 'rmdir DIRECTORY...',
  run: (ctx) => {
    if (ctx.args.length === 0) throw new UsageError('rmdir: missing operand');
    const outcome = forEachOperand(ctx.args, 'rmdir', (operand) => {
      const path = pathOf(ctx, operand);
      const node = ctx.fs.mustLookup(path, access(ctx, 'rmdir'));
      if (!isDirectory(node)) {
        throw new UsageError(`rmdir: failed to remove '${operand}': Not a directory`);
      }
      if (Object.keys(node.children).length > 0) {
        throw new UsageError(`rmdir: failed to remove '${operand}': Directory not empty`);
      }
      // Emptiness is already proven, so the recursive guard in remove() would
      // only get in the way here.
      ctx.fs.remove(path, { ...access(ctx, 'rmdir'), recursive: true });
    });
    return { stdout: '', ...outcome };
  },
};

const touch: CommandSpec = {
  name: 'touch',
  summary: 'create an empty file, or update its timestamp',
  synopsis: 'touch FILE...',
  run: (ctx) => {
    if (ctx.args.length === 0) throw new UsageError('touch: missing file operand');
    const outcome = forEachOperand(ctx.args, 'touch', (operand) => {
      const path = pathOf(ctx, operand);
      const existing = ctx.fs.lookup(path, access(ctx, 'touch'));
      if (existing) {
        existing.mtime = Date.now();
        return;
      }
      ctx.fs.writeFile(path, '', access(ctx, 'touch'));
    });
    return { stdout: '', ...outcome };
  },
};

const rm: CommandSpec = {
  name: 'rm',
  summary: 'remove files, and with -r whole directories',
  synopsis: 'rm [-r] [-f] FILE...',
  run: (ctx) => {
    const force = hasFlag(ctx.flags, 'f', 'force');
    if (ctx.args.length === 0) {
      return force ? OK : fail('rm: missing operand', 1);
    }
    const recursive = hasFlag(ctx.flags, 'r') || hasFlag(ctx.flags, 'R', 'recursive');

    const outcome = forEachOperand(ctx.args, 'rm', (operand) => {
      const path = pathOf(ctx, operand);
      if (!ctx.fs.exists(path)) {
        if (force) return;
        throw new UsageError(`rm: cannot remove '${operand}': No such file or directory`);
      }
      ctx.fs.remove(path, { ...access(ctx, 'rm'), recursive });
    });
    return { stdout: '', ...outcome };
  },
};

/** Shared implementation for cp and mv, which differ only in the final unlink. */
function transfer(name: 'cp' | 'mv'): CommandSpec {
  return {
    name,
    summary: name === 'cp' ? 'copy files and directories' : 'move or rename files',
    synopsis: `${name} [-r] SOURCE... DESTINATION`,
    run: (ctx) => {
      if (ctx.args.length < 2) {
        throw new UsageError(`${name}: missing destination file operand`);
      }
      const recursive = hasFlag(ctx.flags, 'r') || hasFlag(ctx.flags, 'R', 'recursive');
      const destinationOperand = ctx.args.at(-1)!;
      const sources = ctx.args.slice(0, -1);
      const destination = pathOf(ctx, destinationOperand);
      const destinationNode = ctx.fs.lookup(destination, access(ctx, name));

      if (sources.length > 1 && (!destinationNode || !isDirectory(destinationNode))) {
        return fail(`${name}: target '${destinationOperand}' is not a directory`);
      }

      const outcome = forEachOperand(sources, name, (operand) => {
        const source = pathOf(ctx, operand);
        const node = ctx.fs.mustLookup(source, { ...access(ctx, name), followSymlinks: false });
        if (name === 'cp' && isDirectory(node) && !recursive) {
          throw new UsageError(`cp: -r not specified; omitting directory '${operand}'`);
        }
        if (name === 'cp') ctx.fs.copy(source, destination, access(ctx, name));
        else ctx.fs.move(source, destination, access(ctx, name));
      });
      return { stdout: '', ...outcome };
    },
  };
}

const ln: CommandSpec = {
  name: 'ln',
  summary: 'create a hard link, or with -s a symbolic link',
  synopsis: 'ln [-s] TARGET LINK_NAME',
  run: (ctx) => {
    const [targetOperand, linkOperand] = ctx.args;
    if (!targetOperand) throw new UsageError('ln: missing file operand');

    const target = pathOf(ctx, targetOperand);
    const linkName = linkOperand ?? basename(targetOperand);
    const linkPath = pathOf(ctx, linkName);
    const symbolic = hasFlag(ctx.flags, 's', 'symbolic');

    if (symbolic) {
      // A symlink may point at something that does not exist yet — that is the
      // whole difference from a hard link, and the lesson relies on it.
      ctx.fs.attach(linkPath, createSymlink(target, { owner: ctx.session.user.name }), {
        ...access(ctx, 'ln'),
      });
      return OK;
    }

    const node = ctx.fs.lookup(target, { ...access(ctx, 'ln'), followSymlinks: false });
    if (!node) return fail(`ln: failed to access '${targetOperand}': No such file or directory`);
    if (isDirectory(node)) {
      return fail(`ln: ${targetOperand}: hard link not allowed for directory`);
    }
    // A hard link is the same inode under a second name, modelled here by
    // attaching the identical object rather than a clone.
    ctx.fs.attach(linkPath, node, access(ctx, 'ln'));
    return OK;
  },
};

const teeCommand: CommandSpec = {
  name: 'tee',
  summary: 'copy stdin to a file and to stdout',
  synopsis: 'tee [-a] FILE...',
  readsStdin: true,
  run: (ctx) => {
    const append = hasFlag(ctx.flags, 'a', 'append');
    const outcome = forEachOperand(ctx.args, 'tee', (operand) => {
      const path = pathOf(ctx, operand);
      if (append) ctx.fs.appendFile(path, ctx.stdin, access(ctx, 'tee'));
      else ctx.fs.writeFile(path, ctx.stdin, access(ctx, 'tee'));
    });
    return { stdout: ctx.stdin, ...outcome };
  },
};

export const mutateCommands: CommandSpec[] = [
  mkdir,
  rmdir,
  touch,
  rm,
  transfer('cp'),
  transfer('mv'),
  ln,
  teeCommand,
];
