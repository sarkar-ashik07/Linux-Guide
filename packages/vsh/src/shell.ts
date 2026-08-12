/**
 * The shell executor.
 *
 * Responsibilities, in order: expand variables and aliases, parse into
 * pipelines, expand globs, dispatch each stage to a command, thread stdout of
 * one stage into stdin of the next, and apply redirections.
 *
 * Commands never touch the terminal. They return strings. That is what makes
 * the whole engine testable and lets the same code run in a worker later.
 */

import { CommandNotFoundError, ShellError } from './errors';
import { FileSystem } from './fs/filesystem';
import { createDirectory } from './fs/node';
import { contractHome, resolve } from './fs/path';
import { createSnapshot, isValidSnapshot, type SessionSnapshot } from './fs/serialize';
import { parseFlags } from './parser/flags';
import { expandAll } from './parser/glob';
import { parseLine, type Pipeline, type Redirection, type Stage } from './parser/parse';
import { getCommand, listCommands } from './commands/index';
import type { CommandResult, DirectoryNode, ShellSession, ShellUser } from './types';

export interface ShellOptions {
  root?: DirectoryNode;
  user?: Partial<ShellUser>;
  hostname?: string;
  cwd?: string;
  env?: Record<string, string>;
}

const DEFAULT_USER: ShellUser = {
  name: 'ash',
  uid: 1000,
  gid: 1000,
  groups: ['ash', 'adm', 'sudo'],
  home: '/home/ash',
};

export class Shell {
  readonly fs: FileSystem;
  session: ShellSession;

  constructor(options: ShellOptions = {}) {
    const user: ShellUser = { ...DEFAULT_USER, ...options.user };
    this.fs = new FileSystem(options.root ?? createDirectory());
    this.session = {
      user,
      hostname: options.hostname ?? 'linux-box',
      cwd: options.cwd ?? user.home,
      env: {
        HOME: user.home,
        USER: user.name,
        SHELL: '/bin/bash',
        PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
        PWD: options.cwd ?? user.home,
        LANG: 'en_US.UTF-8',
        ...options.env,
      },
      aliases: { ll: 'ls -alF', la: 'ls -A', l: 'ls -CF' },
      history: [],
      lastStatus: 0,
      elevated: false,
    };
  }

  /** The string a real prompt would show, e.g. `ash@linux-box:~/lab$ `. */
  get prompt(): string {
    const { user, hostname, cwd } = this.session;
    return `${user.name}@${hostname}:${contractHome(cwd, user.home)}$ `;
  }

  /** Resolves a path the way this session would. */
  resolve(input: string): string {
    return resolve(this.session.cwd, input, this.session.user.home);
  }

  /**
   * Executes one line of input.
   *
   * Never throws: a `ShellError` becomes stderr plus a non-zero exit code, and
   * anything unexpected is reported as an internal error rather than
   * propagating into React's render tree.
   */
  execute(line: string): CommandResult {
    const trimmed = line.trim();
    if (trimmed.length > 0) this.session.history.push(trimmed);
    this.session.elevated = false;

    let result: CommandResult = { stdout: '', stderr: '', code: 0 };
    try {
      const pipelines = parseLine(this.expandVariables(trimmed));
      for (const pipeline of pipelines) {
        result = this.runPipeline(pipeline);
        this.session.lastStatus = result.code;
      }
    } catch (error) {
      result = toResult(error);
      this.session.lastStatus = result.code;
    }
    this.session.env.PWD = this.session.cwd;
    return result;
  }

  /** Runs a line without recording history — used by `sudo` and objectives. */
  executeQuietly(line: string): CommandResult {
    try {
      const pipelines = parseLine(line);
      let result: CommandResult = { stdout: '', stderr: '', code: 0 };
      for (const pipeline of pipelines) result = this.runPipeline(pipeline);
      return result;
    } catch (error) {
      return toResult(error);
    }
  }

  private runPipeline(pipeline: Pipeline): CommandResult {
    let stdin = '';
    let result: CommandResult = { stdout: '', stderr: '', code: 0 };
    let stderr = '';

    for (const [index, stage] of pipeline.stages.entries()) {
      const isLast = index === pipeline.stages.length - 1;
      result = this.runStage(stage, stdin);
      stderr += result.stderr;
      stdin = result.stdout;
      // A failing stage still feeds its (empty) output onward, like a real pipe.
      if (isLast) break;
    }

    return { stdout: result.stdout, stderr, code: result.code };
  }

  private runStage(stage: Stage, stdin: string): CommandResult {
    const inputRedirect = stage.redirections.find((r) => r.operator === '<');
    const effectiveStdin = inputRedirect
      ? this.fs.readFile(this.resolve(inputRedirect.target), {
          user: this.session.user,
          elevated: this.session.elevated,
          command: 'bash',
        })
      : stdin;

    const expanded = this.applyAlias(stage.tokens);
    const name = expanded[0]?.value;
    if (name === undefined) return { stdout: '', stderr: '', code: 0 };

    const command = getCommand(name);
    if (!command) throw new CommandNotFoundError(`bash: ${name}`);

    const rawArgv = expanded.slice(1);
    const argv = expandAll(this.fs, rawArgv, this.session.cwd, this.session.user.home);
    const { flags, operands } = parseFlags(argv, command.valueFlags ?? []);

    // A command that throws still has its redirections applied, so
    // `cat /nope 2> errors.txt` captures the error instead of printing it.
    let result: CommandResult;
    try {
      result = command.run({
        args: operands,
        flags,
        argv,
        stdin: effectiveStdin,
        session: this.session,
        fs: this.fs,
        exec: (nested) => this.executeQuietly(nested),
      });
    } catch (error) {
      result = toResult(error);
    }

    return this.applyOutputRedirections(stage.redirections, result);
  }

  private applyOutputRedirections(
    redirections: Redirection[],
    result: CommandResult,
  ): CommandResult {
    let { stdout, stderr } = result;

    for (const redirection of redirections) {
      if (redirection.operator === '<') continue;
      const path = this.resolve(redirection.target);
      const access = {
        user: this.session.user,
        elevated: this.session.elevated,
        command: 'bash',
      };

      const payload =
        redirection.operator === '2>'
          ? stderr
          : redirection.operator === '&>'
            ? stdout + stderr
            : stdout;
      const body = payload.length > 0 && !payload.endsWith('\n') ? `${payload}\n` : payload;

      if (redirection.operator === '>>') this.fs.appendFile(path, body, access);
      else this.fs.writeFile(path, body, access);

      if (redirection.operator === '2>') stderr = '';
      else if (redirection.operator === '&>') {
        stdout = '';
        stderr = '';
      } else stdout = '';
    }

    return { stdout, stderr, code: result.code };
  }

  /** Substitutes an alias in command position only, as bash does. */
  private applyAlias(tokens: Stage['tokens']): Stage['tokens'] {
    const head = tokens[0];
    if (!head || head.quoted) return tokens;
    const alias = this.session.aliases[head.value];
    if (alias === undefined) return tokens;
    const replacement = alias.split(/\s+/).map((value) => ({ value, quoted: false }));
    return [...replacement, ...tokens.slice(1)];
  }

  /**
   * Expands `$VAR`, `${VAR}` and `$?`.
   *
   * Single-quoted regions are skipped, which is exactly the rule learners are
   * being taught in the quoting lesson.
   */
  private expandVariables(line: string): string {
    let output = '';
    let quote: string | null = null;

    for (let index = 0; index < line.length; index += 1) {
      const char = line[index]!;

      if (char === '\\' && index + 1 < line.length) {
        output += char + line[index + 1]!;
        index += 1;
        continue;
      }
      if (quote === "'") {
        output += char;
        if (char === "'") quote = null;
        continue;
      }
      if (char === "'" || char === '"') {
        quote = quote === char ? null : char;
        output += char;
        continue;
      }
      if (char !== '$') {
        output += char;
        continue;
      }

      const rest = line.slice(index + 1);
      const braced = /^\{(\w+)\}/.exec(rest);
      const bare = /^(\w+|\?)/.exec(rest);
      const match = braced ?? bare;
      if (!match?.[1]) {
        output += char;
        continue;
      }

      const name = match[1];
      output += name === '?' ? String(this.session.lastStatus) : (this.session.env[name] ?? '');
      index += match[0].length;
    }

    return output;
  }

  // ---------------------------------------------------------------------------
  // Persistence
  // ---------------------------------------------------------------------------

  snapshot(): SessionSnapshot {
    return createSnapshot(this.fs.getRoot(), this.session);
  }

  restore(snapshot: unknown): boolean {
    if (!isValidSnapshot(snapshot)) return false;
    this.fs.load(snapshot.root);
    this.session = snapshot.session;
    return true;
  }

  static availableCommands(): string[] {
    return listCommands();
  }
}

function toResult(error: unknown): CommandResult {
  if (error instanceof ShellError) {
    return { stdout: '', stderr: `${error.message}\n`, code: error.code };
  }
  const message = error instanceof Error ? error.message : String(error);
  return { stdout: '', stderr: `vsh: internal error: ${message}\n`, code: 70 };
}
