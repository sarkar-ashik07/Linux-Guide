/**
 * Shell builtins and system information: echo, history, alias, type, env,
 * export, uname, hostname, date, clear, help.
 */

import * as ansi from '../ansi';
import { COMMAND_GROUPS, getCommand } from './index';
import { hasFlag } from '../parser/flags';
import type { CommandSpec } from '../types';
import { fail, lines, ok, OK, padEnd, padStart } from './helpers';

const BUILTINS = new Set(['cd', 'echo', 'pwd', 'type', 'history', 'alias', 'export', 'umask']);

/** The escapes `echo -e` understands. */
const ESCAPES: Record<string, string> = {
  n: '\n',
  t: '\t',
  r: '\r',
  '0': '\0',
  a: '\x07',
  b: '\b',
  '\\': '\\',
};

const echo: CommandSpec = {
  name: 'echo',
  summary: 'print its arguments',
  synopsis: 'echo [-n] [-e] [STRING...]',
  /*
   * echo is the one command that must not refuse an unknown flag, because
   * bash's echo does not have any: `echo -Q` prints `-Q`. Only `-n`, `-e` and
   * `-E` are read, and only while they are the leading words.
   */
  ownArgv: true,
  run: (ctx) => {
    const words = [...ctx.argv];
    let noNewline = false;
    let interpret = false;

    while (words.length > 0 && /^-[neE]+$/.test(words[0]!)) {
      const flag = words.shift()!;
      if (flag.includes('n')) noNewline = true;
      if (flag.includes('e')) interpret = true;
      if (flag.includes('E')) interpret = false;
    }

    // Variable expansion already happened in the shell, so echo is genuinely
    // this simple — which is the point worth teaching.
    const body = words.join(' ');
    const text = interpret
      ? body.replace(/\\(.)/g, (whole, character: string) => ESCAPES[character] ?? whole)
      : body;
    return ok(noNewline ? text : `${text}\n`);
  },
};

const history: CommandSpec = {
  name: 'history',
  summary: 'show previously entered commands',
  synopsis: 'history [-c]',
  knownFlags: ['c'],
  // bash right-aligns the number in a five-wide field and then leaves two
  // spaces. Lessons show real bash output, so this has to be real bash output.
  run: (ctx) => {
    if (hasFlag(ctx.flags, 'c')) {
      ctx.session.history.length = 0;
      return OK;
    }
    return lines(
      ctx.session.history.map((entry, index) => `${padStart(String(index + 1), 5)}  ${entry}`),
    );
  },
};

const unalias: CommandSpec = {
  name: 'unalias',
  summary: 'remove a command shortcut',
  synopsis: 'unalias NAME...',
  run: (ctx) => {
    const errors: string[] = [];
    for (const name of ctx.args) {
      if (ctx.session.aliases[name] === undefined) errors.push(`bash: unalias: ${name}: not found`);
      else delete ctx.session.aliases[name];
    }
    return errors.length > 0 ? fail(errors.join('\n')) : OK;
  },
};

/**
 * `true` and `false` exist so `&&` and `||` can be practised on their own.
 *
 * Both are real programs on a real machine, and a learner testing what `||`
 * does reaches for them first.
 */
const trueCommand: CommandSpec = {
  name: 'true',
  summary: 'do nothing, successfully',
  synopsis: 'true',
  run: () => OK,
};

const falseCommand: CommandSpec = {
  name: 'false',
  summary: 'do nothing, unsuccessfully',
  synopsis: 'false',
  run: () => ({ stdout: '', stderr: '', code: 1 }),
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

/**
 * `set`, as far as a script needs it.
 *
 * Almost every script opens with `set -euo pipefail`, so a shell that reported
 * "command not found" for it could not run one at all. The options are
 * recorded rather than acted on here, except `-e`, which the script runner
 * honours by stopping at the first failing line.
 */
const setCommand: CommandSpec = {
  name: 'set',
  summary: 'set shell options',
  synopsis: 'set [-e] [-u] [-o OPTION]',
  ownArgv: true,
  run: (ctx) => {
    ctx.session.exitOnError = ctx.argv.some(
      (token) => token.startsWith('-') && !token.startsWith('--') && token.includes('e'),
    );
    return OK;
  },
};

const uname: CommandSpec = {
  name: 'uname',
  summary: 'print kernel information',
  synopsis: 'uname [-a] [-r] [-s] [-n] [-m]',
  knownFlags: ['a', 'r', 's', 'n', 'm'],
  knownLongFlags: ['all', 'kernel-release', 'kernel-name', 'nodename', 'machine'],
  run: (ctx) => {
    const release = '6.8.0-45-generic';
    if (hasFlag(ctx.flags, 'r', 'kernel-release')) return ok(`${release}\n`);
    if (hasFlag(ctx.flags, 'n', 'nodename')) return ok(`${ctx.session.hostname}\n`);
    if (hasFlag(ctx.flags, 'm', 'machine')) return ok('x86_64\n');
    if (hasFlag(ctx.flags, 's', 'kernel-name')) return ok('Linux\n');
    if (hasFlag(ctx.flags, 'a', 'all')) {
      // No distribution name here. A real `uname -a` carries the build string
      // of whichever distribution built the kernel; naming one would make this
      // sandbox that distribution, which the course is careful never to be.
      return ok(`Linux ${ctx.session.hostname} ${release} #45 SMP x86_64 GNU/Linux\n`);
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

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const date: CommandSpec = {
  name: 'date',
  summary: 'print the current date and time',
  synopsis: 'date',
  /*
   * GNU `date` prints `Thu 13 Aug 2026 15:06:24 UTC`, with the day of the
   * month space-padded rather than zero-padded. `toUTCString()` gives
   * `Thu, 13 Aug 2026 15:06:24 GMT`, which is close enough to look right and
   * wrong enough to teach a learner a format that does not exist.
   */
  run: () => {
    const now = new Date();
    const day = padStart(String(now.getUTCDate()), 2);
    const time = [now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds()]
      .map((part) => String(part).padStart(2, '0'))
      .join(':');
    return ok(
      `${DAYS[now.getUTCDay()]} ${day} ${MONTHS[now.getUTCMonth()]} ${now.getUTCFullYear()} ${time} UTC\n`,
    );
  },
};

/**
 * `sleep` exists so `Ctrl-C` can be taught honestly.
 *
 * Chapter 1 calls `Ctrl-C` the most important key on the keyboard and then, in
 * a sandbox where nothing takes time, gives the learner nothing to press it on.
 * This command reports how long it would block; the terminal counts the time
 * down and lets `Ctrl-C` cut it short.
 *
 * The engine itself never waits, so every other caller — tests included — sees
 * an instant, pure result.
 */
const sleep: CommandSpec = {
  name: 'sleep',
  summary: 'wait for a number of seconds',
  synopsis: 'sleep SECONDS',
  ownArgv: true,
  run: ({ argv }) => {
    const raw = argv[0];
    if (raw === undefined) return fail('sleep: missing operand\n');

    const seconds = Number(raw);
    if (!Number.isFinite(seconds) || seconds < 0) {
      return fail(`sleep: invalid time interval '${raw}'\n`);
    }

    // Capped so a mistyped `sleep 9999` cannot strand the learner staring at a
    // frozen prompt. Long enough to make the point; short enough to escape.
    return { stdout: '', stderr: '', code: 0, blocksForMs: Math.min(seconds, 30) * 1000 };
  },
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
  unalias,
  trueCommand,
  falseCommand,
  type,
  env,
  exportCommand,
  setCommand,
  uname,
  hostname,
  date,
  sleep,
  clear,
  help,
  su,
];
