/**
 * Creating and changing things: mkdir, rmdir, touch, rm, cp, mv, ln.
 */

import { ShellError, UsageError } from '../errors';
import { createSymlink, isFile, sizeOf } from '../fs/node';
import { basename, ROOT } from '../fs/path';
import { hasFlag } from '../parser/flags';
import type { CommandSpec, FsNode } from '../types';
import { isDirectory } from './guards';
import { access, fail, OK, pathOf } from './helpers';

/**
 * The question GNU asks before removing something under `-i`.
 *
 * See the note on `interactive` in `rm` for why the answer is always "no"
 * inside the practice terminal.
 */
function removalPrompt(operand: string, node: FsNode): string {
  if (isDirectory(node)) {
    return Object.keys(node.children).length > 0
      ? `rm: descend into directory '${operand}'? `
      : `rm: remove directory '${operand}'? `;
  }
  if (isFile(node) && sizeOf(node) === 0) return `rm: remove regular empty file '${operand}'? `;
  return `rm: remove regular file '${operand}'? `;
}

/**
 * A destination written with a trailing slash must already be a directory.
 *
 * This is the difference between moving a file and silently renaming it, and
 * it is the reason the habit is worth teaching: `mv notes.txt backup/` fails
 * loudly when `backup` does not exist, where `mv notes.txt backup` would
 * quietly produce a file called `backup` instead.
 */
function checkTrailingSlash(
  name: 'cp' | 'mv',
  operand: string,
  destinationOperand: string,
  destinationNode: FsNode | null,
): void {
  if (!destinationOperand.endsWith('/')) return;
  if (destinationNode && isDirectory(destinationNode)) return;
  throw new UsageError(
    name === 'cp'
      ? `cp: cannot create regular file '${destinationOperand}': Not a directory`
      : `mv: cannot move '${operand}' to '${destinationOperand}': Not a directory`,
  );
}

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
  knownFlags: ['p'],
  knownLongFlags: ['parents'],
  run: (ctx) => {
    if (ctx.args.length === 0) throw new UsageError('mkdir: missing operand');
    const recursive = hasFlag(ctx.flags, 'p', 'parents');
    const outcome = forEachOperand(ctx.args, 'mkdir', (operand) => {
      try {
        ctx.fs.makeDirectory(pathOf(ctx, operand), { ...access(ctx, 'mkdir'), recursive });
      } catch (error) {
        /*
         * GNU says what it was trying to do, and names the directory the way
         * the person typed it:
         *
         *   mkdir: cannot create directory 'a/b/c': No such file or directory
         *
         * The filesystem layer reports the resolved path of whichever
         * component was missing, which is true but is not what a learner sees
         * on a real machine — and Chapter 4 quotes this message.
         */
        const reason = error instanceof Error ? (error.message.split(': ').pop() ?? '') : '';
        throw new ShellError(`mkdir: cannot create directory '${operand}': ${reason}`);
      }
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
  synopsis: 'rm [-r] [-f] [-i] FILE...',
  knownFlags: ['r', 'R', 'f', 'i'],
  knownLongFlags: ['recursive', 'force', 'interactive'],
  run: (ctx) => {
    const force = hasFlag(ctx.flags, 'f', 'force');
    if (ctx.args.length === 0) {
      return force ? OK : fail('rm: missing operand', 1);
    }
    const recursive = hasFlag(ctx.flags, 'r') || hasFlag(ctx.flags, 'R', 'recursive');
    /*
     * `-i` asks before each file, and `-f` beats it — both as GNU documents.
     *
     * There is no keyboard to answer with here: a command runs, prints, and
     * ends. That is not a shortcut, it is what real `rm -i` does when nothing
     * can be read from the terminal — it asks, reads end-of-input, and treats
     * that as "no". So the question is printed and the file survives, which is
     * both truthful and the point Chapter 6 is making about the flag.
     */
    const interactive = !force && hasFlag(ctx.flags, 'i', 'interactive');
    const questions: string[] = [];

    const outcome = forEachOperand(ctx.args, 'rm', (operand) => {
      const path = pathOf(ctx, operand);
      if (path === ROOT && recursive) {
        throw new ShellError(
          `rm: it is dangerous to operate recursively on '/'\n` +
            `rm: use --no-preserve-root to override this failsafe`,
        );
      }
      const node = ctx.fs.lookup(path, { ...access(ctx, 'rm'), followSymlinks: false });
      if (!node) {
        if (force) return;
        throw new UsageError(`rm: cannot remove '${operand}': No such file or directory`);
      }
      if (isDirectory(node) && !recursive) {
        throw new UsageError(`rm: cannot remove '${operand}': Is a directory`);
      }
      if (interactive) {
        questions.push(removalPrompt(operand, node));
        return;
      }
      try {
        ctx.fs.remove(path, { ...access(ctx, 'rm'), recursive });
      } catch (error) {
        // The filesystem names the resolved path. GNU names the operand the
        // way it was typed, and Chapter 6 quotes these messages.
        const reason = error instanceof Error ? (error.message.split(': ').pop() ?? '') : '';
        throw new ShellError(`rm: cannot remove '${operand}': ${reason}`);
      }
    });
    if (questions.length > 0) {
      return {
        stdout: '',
        stderr: `${questions.join('\n')}\n${outcome.stderr}`,
        code: outcome.code,
      };
    }
    return { stdout: '', ...outcome };
  },
};

/** Shared implementation for cp and mv, which differ only in the final unlink. */
function transfer(name: 'cp' | 'mv'): CommandSpec {
  return {
    name,
    summary: name === 'cp' ? 'copy files and directories' : 'move or rename files',
    synopsis: `${name} [-r] [-i] [-f] SOURCE... DESTINATION`,
    knownFlags: ['r', 'R', 'i', 'f'],
    knownLongFlags: ['recursive', 'interactive', 'force'],
    run: (ctx) => {
      if (ctx.args.length < 2) {
        throw new UsageError(`${name}: missing destination file operand`);
      }
      const recursive = hasFlag(ctx.flags, 'r') || hasFlag(ctx.flags, 'R', 'recursive');
      // As in `rm`, the question is asked and end-of-input answers it "no".
      const interactive =
        !hasFlag(ctx.flags, 'f', 'force') && hasFlag(ctx.flags, 'i', 'interactive');
      const destinationOperand = ctx.args.at(-1)!;
      const sources = ctx.args.slice(0, -1);
      const destination = pathOf(ctx, destinationOperand);
      const destinationNode = ctx.fs.lookup(destination, access(ctx, name));
      const questions: string[] = [];

      if (sources.length > 1 && (!destinationNode || !isDirectory(destinationNode))) {
        return fail(`${name}: target '${destinationOperand}' is not a directory`);
      }

      const outcome = forEachOperand(sources, name, (operand) => {
        const source = pathOf(ctx, operand);
        const node = ctx.fs.mustLookup(source, { ...access(ctx, name), followSymlinks: false });
        if (name === 'cp' && isDirectory(node) && !recursive) {
          throw new UsageError(`cp: -r not specified; omitting directory '${operand}'`);
        }
        checkTrailingSlash(name, operand, destinationOperand, destinationNode);

        // What would be written over: the destination itself, or the entry of
        // the same name inside it when the destination is a directory.
        const existing =
          destinationNode && isDirectory(destinationNode)
            ? destinationNode.children[basename(source)]
            : destinationNode;
        if (interactive && existing) {
          const target =
            destinationNode && isDirectory(destinationNode)
              ? `${destinationOperand.replace(/\/$/, '')}/${basename(source)}`
              : destinationOperand;
          questions.push(`${name}: overwrite '${target}'? `);
          return;
        }

        // A copy is a new file and belongs to whoever made it. A move is the
        // same file under a new name, so it keeps its owner.
        if (name === 'cp') ctx.fs.copy(source, destination, { ...access(ctx, name), reown: true });
        else ctx.fs.move(source, destination, access(ctx, name));
      });
      if (questions.length > 0) {
        return {
          stdout: '',
          stderr: `${questions.join('\n')}\n${outcome.stderr}`,
          code: outcome.code,
        };
      }
      return { stdout: '', ...outcome };
    },
  };
}

const ln: CommandSpec = {
  name: 'ln',
  summary: 'create a hard link, or with -s a symbolic link',
  synopsis: 'ln [-s] TARGET LINK_NAME',
  knownFlags: ['s'],
  knownLongFlags: ['symbolic'],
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
  knownFlags: ['a'],
  knownLongFlags: ['append'],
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
