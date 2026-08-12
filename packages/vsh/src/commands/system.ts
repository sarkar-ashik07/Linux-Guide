/**
 * Shell builtins and system information: echo, history, alias, type, env,
 * export, uname, hostname, date, clear, help.
 */

import * as ansi from '../ansi';
import { COMMAND_GROUPS, getCommand } from './index';
import { hasFlag } from '../parser/flags';
import type { CommandSpec } from '../types';
import { lines, ok, OK, padEnd } from './helpers';

const BUILTINS = new Set(['cd', 'echo', 'pwd', 'type', 'history', 'alias', 'export', 'umask']);

const echo: CommandSpec = {
  name: 'echo',
  summary: 'print its arguments',
  synopsis: 'echo [-n] [STRING...]',
  run: (ctx) => {
    // Variable expansion already happened in the shell, so echo is genuinely
    // this simple — which is the point worth teaching.
    const body = ctx.args.join(' ');
    return ok(hasFlag(ctx.flags, 'n') ? body : `${body}\n`);
  },
};

const history: CommandSpec = {
  name: 'history',
  summary: 'show previously entered commands',
  synopsis: 'history',
  run: (ctx) =>
    lines(ctx.session.history.map((entry, index) => `${padEnd(String(index + 1), 5)} ${entry}`)),
};

const alias: CommandSpec = {
  name: 'alias',
  summary: 'list or define command shortcuts',
  synopsis: 'alias [NAME=VALUE]',
  run: (ctx) => {
    if (ctx.args.length === 0) {
      const entries = Object.entries(ctx.session.aliases).sort(([a], [b]) => a.localeCompare(b));
      return lines(entries.map(([name, value]) => `alias ${name}='${value}'`));
    }
    for (const argument of ctx.args) {
      const equals = argument.indexOf('=');
      if (equals === -1) continue;
      const name = argument.slice(0, equals);
      ctx.session.aliases[name] = argument.slice(equals + 1).replace(/^["']|["']$/g, '');
    }
    return OK;
  },
};

const type: CommandSpec = {
  name: 'type',
  summary: 'say whether a name is a builtin, alias or program',
  synopsis: 'type NAME...',
  run: (ctx) =>
    lines(
      ctx.args.map((name) => {
        const aliased = ctx.session.aliases[name];
        if (aliased !== undefined) return `${name} is aliased to \`${aliased}'`;
        if (BUILTINS.has(name)) return `${name} is a shell builtin`;
        if (getCommand(name)) return `${name} is /usr/bin/${name}`;
        return `bash: type: ${name}: not found`;
      }),
    ),
};

const env: CommandSpec = {
  name: 'env',
  summary: 'print the environment',
  synopsis: 'env',
  run: (ctx) =>
    lines(
      Object.entries(ctx.session.env)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, value]) => `${name}=${value}`),
    ),
};

const exportCommand: CommandSpec = {
  name: 'export',
  summary: 'set an environment variable',
  synopsis: 'export NAME=VALUE',
  run: (ctx) => {
    for (const argument of ctx.args) {
      const equals = argument.indexOf('=');
      if (equals === -1) continue;
      ctx.session.env[argument.slice(0, equals)] = argument.slice(equals + 1);
    }
    return OK;
  },
};

const uname: CommandSpec = {
  name: 'uname',
  summary: 'print kernel information',
  synopsis: 'uname [-a] [-r]',
  run: (ctx) => {
    const release = '6.8.0-45-generic';
    if (hasFlag(ctx.flags, 'r', 'kernel-release')) return ok(`${release}\n`);
    if (hasFlag(ctx.flags, 'a', 'all')) {
      return ok(`Linux ${ctx.session.hostname} ${release} #45-Ubuntu SMP x86_64 GNU/Linux\n`);
    }
    return ok('Linux\n');
  },
};

const hostname: CommandSpec = {
  name: 'hostname',
  summary: 'print the machine name',
  synopsis: 'hostname',
  run: (ctx) => ok(`${ctx.session.hostname}\n`),
};

const date: CommandSpec = {
  name: 'date',
  summary: 'print the current date and time',
  synopsis: 'date',
  run: () => ok(`${new Date().toUTCString()}\n`),
};

/**
 * `clear` produces the ANSI erase sequence rather than a magic flag, so the
 * renderer stays a plain ANSI consumer with no special cases.
 */
const clear: CommandSpec = {
  name: 'clear',
  summary: 'clear the screen',
  synopsis: 'clear',
  run: () => ok('[2J[H'),
};

const help: CommandSpec = {
  name: 'help',
  summary: 'list the commands this emulator supports',
  synopsis: 'help [COMMAND]',
  run: (ctx) => {
    const requested = ctx.args[0];
    if (requested) {
      const command = getCommand(requested);
      if (!command)
        return { stdout: '', stderr: `help: no help topics match '${requested}'\n`, code: 1 };
      return ok(
        `${ansi.bold(command.name)} — ${command.summary}\n\n  ${command.synopsis}\n\n` +
          `Try: man ${command.name}\n`,
      );
    }

    const body = COMMAND_GROUPS.map(
      (group) => `  ${padEnd(group.label, 18)}${group.commands.join('  ')}`,
    );

    return ok(
      [
        ansi.bold('Commands available in this sandbox'),
        '',
        ...body,
        '',
        ansi.dim('Pipes and redirection work: cat file | grep pattern | wc -l'),
        ansi.dim('This is a simulation. Everything you learn here transfers to a real machine.'),
        '',
      ].join('\n'),
    );
  },
};

const su: CommandSpec = {
  name: 'su',
  summary: 'switch user',
  synopsis: 'su [USER]',
  run: () => ({
    stdout: '',
    stderr: 'su: Authentication failure\n',
    code: 1,
  }),
};

export const systemCommands: CommandSpec[] = [
  echo,
  history,
  alias,
  type,
  env,
  exportCommand,
  uname,
  hostname,
  date,
  clear,
  help,
  su,
];
