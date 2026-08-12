/**
 * The Linux security model: chmod, chown, umask, id, whoami, groups, getcap.
 *
 * These commands carry more teaching weight than any others in the emulator —
 * roughly half of Linux privilege escalation lives in the concepts here — so
 * they model real behaviour closely, including the failure cases.
 */

import { UsageError } from '../errors';
import { applyMode, isSetuid } from '../fs/permissions';
import { hasFlag } from '../parser/flags';
import type { CommandSpec } from '../types';
import { isDirectory } from './guards';
import { access, fail, lines, ok, OK, pathOf } from './helpers';

const chmod: CommandSpec = {
  name: 'chmod',
  summary: 'change permission bits, octal or symbolic',
  synopsis: 'chmod [-R] MODE FILE...',
  run: (ctx) => {
    const [modeArgument, ...operands] = ctx.args;
    if (modeArgument === undefined || operands.length === 0) {
      throw new UsageError('chmod: missing operand');
    }
    const recursive = hasFlag(ctx.flags, 'R', 'recursive');
    const errors: string[] = [];

    const applyTo = (path: string, label: string): void => {
      const node = ctx.fs.lookup(path, { ...access(ctx, 'chmod'), followSymlinks: false });
      if (!node) {
        errors.push(`chmod: cannot access '${label}': No such file or directory`);
        return;
      }
      // Only the owner (or root) may change a file's mode.
      if (!ctx.session.elevated && node.owner !== ctx.session.user.name) {
        errors.push(`chmod: changing permissions of '${label}': Operation not permitted`);
        return;
      }
      const next = applyMode(node.mode, modeArgument);
      if (next === null) {
        errors.push(`chmod: invalid mode: '${modeArgument}'`);
        return;
      }
      node.mode = next;
    };

    for (const operand of operands) {
      const path = pathOf(ctx, operand);
      applyTo(path, operand);
      if (!recursive) continue;
      for (const entry of ctx.fs.walk(path, access(ctx, 'chmod'))) {
        if (entry.path !== path) applyTo(entry.path, entry.path);
      }
    }

    return errors.length > 0 ? fail(errors.join('\n')) : OK;
  },
};

const chown: CommandSpec = {
  name: 'chown',
  summary: 'change the owner of a file',
  synopsis: 'chown [-R] OWNER[:GROUP] FILE...',
  run: (ctx) => {
    const [specification, ...operands] = ctx.args;
    if (specification === undefined || operands.length === 0) {
      throw new UsageError('chown: missing operand');
    }
    // Changing ownership requires root; letting users give files away would
    // defeat disk quotas, which is exactly why Linux forbids it.
    if (!ctx.session.elevated && ctx.session.user.uid !== 0) {
      return fail(`chown: changing ownership of '${operands[0]}': Operation not permitted`);
    }

    const [owner, group] = specification.split(':');
    const errors: string[] = [];

    for (const operand of operands) {
      const node = ctx.fs.lookup(pathOf(ctx, operand), {
        ...access(ctx, 'chown'),
        followSymlinks: false,
      });
      if (!node) {
        errors.push(`chown: cannot access '${operand}': No such file or directory`);
        continue;
      }
      if (owner) node.owner = owner;
      if (group) node.group = group;
    }

    return errors.length > 0 ? fail(errors.join('\n')) : OK;
  },
};

const umask: CommandSpec = {
  name: 'umask',
  summary: 'show the permission bits masked off new files',
  synopsis: 'umask [MASK]',
  run: (ctx) => {
    const value = ctx.args[0];
    if (value === undefined) return ok(`${ctx.session.env.UMASK ?? '0022'}\n`);
    if (!/^[0-7]{3,4}$/.test(value)) return fail(`umask: ${value}: invalid mask`);
    ctx.session.env.UMASK = value.padStart(4, '0');
    return OK;
  },
};

const whoami: CommandSpec = {
  name: 'whoami',
  summary: 'print the current username',
  synopsis: 'whoami',
  run: (ctx) => ok(`${ctx.session.elevated ? 'root' : ctx.session.user.name}\n`),
};

const id: CommandSpec = {
  name: 'id',
  summary: 'print user and group identity',
  synopsis: 'id [USER]',
  run: (ctx) => {
    const { user } = ctx.session;
    const groups = user.groups.map((group, index) => `${1000 + index}(${group})`).join(',');
    return ok(`uid=${user.uid}(${user.name}) gid=${user.gid}(${user.name}) groups=${groups}\n`);
  },
};

const groups: CommandSpec = {
  name: 'groups',
  summary: 'list the groups the user belongs to',
  synopsis: 'groups',
  run: (ctx) => ok(`${ctx.session.user.groups.join(' ')}\n`),
};

const getcap: CommandSpec = {
  name: 'getcap',
  summary: 'list file capabilities, the modern alternative to setuid',
  synopsis: 'getcap [-r] PATH',
  run: (ctx) => {
    // Capabilities are modelled as a fixed table: the emulator's filesystem has
    // no capability xattrs, but the lesson needs something realistic to find.
    const known: Record<string, string> = {
      '/usr/bin/ping': 'cap_net_raw=ep',
      '/usr/bin/python3.12': 'cap_setuid=ep',
    };
    const start = pathOf(ctx, ctx.args[0] ?? '/');
    const found = Object.entries(known)
      .filter(([path]) => path.startsWith(start === '/' ? '/' : start))
      .filter(([path]) => ctx.fs.exists(path))
      .map(([path, capability]) => `${path} ${capability}`);
    return lines(found);
  },
};

const sudoCommand: CommandSpec = {
  name: 'sudo',
  summary: 'run a single command as root',
  synopsis: 'sudo COMMAND [ARGS...]',
  run: (ctx) => {
    if (ctx.argv.length === 0) throw new UsageError('usage: sudo COMMAND');
    if (!ctx.session.user.groups.includes('sudo')) {
      return fail(
        `${ctx.session.user.name} is not in the sudoers file. This incident will be reported.`,
      );
    }

    ctx.session.elevated = true;
    try {
      return ctx.exec(ctx.argv.join(' '));
    } finally {
      // Elevation lasts exactly one command, as it does in a real shell.
      ctx.session.elevated = false;
    }
  },
};

/** Reports setuid binaries — the payload of the Phase 3 security lab. */
const findSuid: CommandSpec = {
  name: 'lsuid',
  summary: 'list setuid binaries (a shortcut for find / -perm -4000)',
  synopsis: 'lsuid [PATH]',
  run: (ctx) => {
    const start = pathOf(ctx, ctx.args[0] ?? '/');
    const found: string[] = [];
    for (const { path, node } of ctx.fs.walk(start, access(ctx, 'lsuid'))) {
      if (node.kind === 'file' && isSetuid(node.mode)) found.push(path);
      if (isDirectory(node)) continue;
    }
    return lines(found);
  },
};

export const permissionCommands: CommandSpec[] = [
  chmod,
  chown,
  umask,
  whoami,
  id,
  groups,
  getcap,
  sudoCommand,
  findSuid,
];
