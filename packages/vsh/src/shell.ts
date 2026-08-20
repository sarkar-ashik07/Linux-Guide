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

import { complete, type Completion } from './complete';
import { CommandNotFoundError, ShellError } from './errors';
import { FileSystem } from './fs/filesystem';
import { createDirectory } from './fs/node';
import { contractHome, resolve } from './fs/path';
import { canExecute } from './fs/permissions';
import { createSnapshot, isValidSnapshot, type SessionSnapshot } from './fs/serialize';
import { parseFlags, rejectUnknownFlags } from './parser/flags';
import { expandAll } from './parser/glob';
import { parseLine, type Pipeline, type PipelineStep, type Stage } from './parser/parse';
import { getCommand, listCommands } from './commands/index';
import { installedNames } from './commands/software';
import { packageProviding } from './packages';
import { renderHelp, renderVersion } from './manpages';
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
   * What pressing Tab on `line` should do.
   *
   * Returns the line as it should look afterwards plus every candidate, leaving
   * the terminal to decide what to draw. Never throws — Tab on nonsense is a
   * no-op, not an error.
   */
  complete(line: string): Completion {
    return complete(line, this.fs, this.session);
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

    let result: CommandResult;
    try {
      result = this.runSteps(parseLine(this.expandVariables(trimmed)));
    } catch (error) {
      result = toResult(error);
    }
    this.session.lastStatus = result.code;
    this.session.env.PWD = this.session.cwd;
    return result;
  }

  /** Runs a line without recording history — used by `sudo` and objectives. */
  executeQuietly(line: string): CommandResult {
    try {
      return this.runSteps(parseLine(line));
    } catch (error) {
      return toResult(error);
    }
  }

  /**
   * Runs each pipeline of a line, honouring how it was joined to the last.
   *
   * Every pipeline that runs prints — the exit code is the final one's, but
   * the output is all of it. Overwriting here once made `echo one; echo two`
   * print only `two`.
   */
  private runSteps(steps: PipelineStep[]): CommandResult {
    let result: CommandResult = { stdout: '', stderr: '', code: 0 };
    let ran = false;

    for (const { pipeline, connector } of steps) {
      // `&&` runs only after success and `||` only after failure, which is the
      // entire reason either exists. The first step always runs.
      if (ran && connector === '&&' && result.code !== 0) continue;
      if (ran && connector === '||' && result.code === 0) continue;

      const stage = this.runPipeline(pipeline);
      this.session.lastStatus = stage.code;
      ran = true;
      result = {
        stdout: result.stdout + stage.stdout,
        stderr: result.stderr + stage.stderr,
        code: stage.code,
        // `blocksForMs` has to survive: without it `sleep 5` returns at once
        // and there is nothing left for Ctrl-C to interrupt.
        ...(stage.blocksForMs === undefined ? {} : { blocksForMs: stage.blocksForMs }),
      };
    }

    return result;
  }

  private runPipeline(pipeline: Pipeline): CommandResult {
    let stdin = '';
    let result: CommandResult = { stdout: '', stderr: '', code: 0 };
    let stderr = '';

    for (const [index, stage] of pipeline.stages.entries()) {
      const isLast = index === pipeline.stages.length - 1;
      /*
       * Whether this stage's stdout is still going to the screen. It is not,
       * if something is piped after it or it is redirected into a file — and
       * `ls` changes shape in that case, exactly as the real one does.
       */
      const toTerminal =
        isLast &&
        !stage.redirections.some(
          (r) => r.operator === '>' || r.operator === '>>' || r.operator === '&>',
        );
      result = this.runStage(stage, stdin, toTerminal);
      stderr += result.stderr;
      stdin = result.stdout;
      // A failing stage still feeds its (empty) output onward, like a real pipe.
      if (isLast) break;
    }

    // `blocksForMs` rides along from the last stage: `sleep 5 | cat` blocks for
    // as long as its slowest part, and the terminal needs to know.
    return {
      stdout: result.stdout,
      stderr,
      code: result.code,
      ...(result.blocksForMs === undefined ? {} : { blocksForMs: result.blocksForMs }),
    };
  }

  /**
   * Runs a program named by path, such as `./deploy.sh`.
   *
   * Only shell scripts can actually be run — a compiled binary is a stub in
   * this filesystem, and pretending to execute one would teach nothing true.
   * The permission checks are the point: without `x` the shell refuses, which
   * is the fact Chapters 4 and 6 kept promising and Chapter 9 finally fixes.
   */
  private runScript(name: string, stdin: string): CommandResult {
    const path = this.resolve(name);
    const node = this.fs.lookup(path, { user: this.session.user, command: 'bash' });
    if (!node)
      return { stdout: '', stderr: `bash: ${name}: No such file or directory\n`, code: 127 };
    if (node.kind === 'directory') {
      return { stdout: '', stderr: `bash: ${name}: Is a directory\n`, code: 126 };
    }
    if (!canExecute(node, this.session.user, this.session.elevated)) {
      return { stdout: '', stderr: `bash: ${name}: Permission denied\n`, code: 126 };
    }
    if (node.kind !== 'file' || !node.content.startsWith('#!')) {
      // A real binary. There is nothing honest to do with one here.
      return {
        stdout: '',
        stderr: `bash: ${name}: cannot execute binary file\n`,
        code: 126,
      };
    }
    if (this.scriptDepth >= 8) {
      return { stdout: '', stderr: `bash: ${name}: too many levels of recursion\n`, code: 1 };
    }

    this.scriptDepth += 1;
    let stdout = '';
    let stderr = '';
    let code = 0;
    try {
      for (const line of node.content.split('\n')) {
        const trimmed = line.trim();
        if (trimmed === '' || trimmed.startsWith('#')) continue;
        const result = this.executeQuietly(trimmed);
        stdout += result.stdout;
        stderr += result.stderr;
        code = result.code;
        if (code !== 0 && this.session.exitOnError === true) break;
      }
    } finally {
      this.scriptDepth -= 1;
      this.session.exitOnError = false;
    }
    void stdin;
    return { stdout, stderr, code };
  }

  private scriptDepth = 0;

  private runStage(stage: Stage, stdin: string, stdoutIsTerminal = true): CommandResult {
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

    // A name with a slash in it is a path to a program, not a command to look
    // up. Chapter 9 turns a script that refuses to run into one that runs, so
    // the refusal has to be about permissions rather than about the name.
    if (name.includes('/')) return this.runScript(name, effectiveStdin);

    const command = getCommand(name);
    if (!command) throw new CommandNotFoundError(`bash: ${name}`);

    /*
     * The emulator knowing how to run something is not the same as it being
     * installed. A command whose package has been removed — or was never
     * there — is refused with the message a real machine gives, which is the
     * single most useful thing a package manager ever prints.
     */
    const provider = packageProviding(name);
    if (provider && !installedNames({ fs: this.fs }).has(provider.name)) {
      return {
        stdout: '',
        stderr:
          `Command '${name}' not found, but can be installed with:\n` +
          `sudo apt install ${provider.name}\n`,
        code: 127,
      };
    }

    const rawArgv = expanded.slice(1);
    const argv = expandAll(this.fs, rawArgv, this.session.cwd, this.session.user.home);
    const { flags, operands } = parseFlags(argv, command.valueFlags ?? []);

    /*
     * A flag the command does not implement is refused here, once, for every
     * command there is.
     *
     * The alternative — which is what this used to do — is to hand the command
     * a flag it never reads and let it answer as though the flag were absent.
     * That produced `ls -S` returning unsorted output with exit 0, which is
     * the most damaging thing this emulator can do: a confident wrong answer
     * a learner has no way to catch.
     */
    if (command.ownArgv !== true) {
      const refusal = rejectUnknownFlags(command, flags);
      if (refusal) {
        return this.applyOutputRedirections(stage, {
          stdout: '',
          stderr: `${refusal.message}\n`,
          code: refusal.code,
        });
      }
    }

    /*
     * `--help` is answered here rather than by each command.
     *
     * Nearly every GNU tool supports it, and a learner who tries `ls --help`
     * and gets a listing of their files has been taught that asking does not
     * work. Handling it centrally means it is true of every command, including
     * ones added later by someone who has not read this comment.
     *
     * Only the long form. `-h` means "human readable" to `ls` and `df`.
     */
    if (flags.long.help === true) {
      return { stdout: renderHelp(command), stderr: '', code: 0 };
    }
    if (flags.long.version === true) {
      return { stdout: renderVersion(command), stderr: '', code: 0 };
    }

    // A command that throws still has its redirections applied, so
    // `cat /nope 2> errors.txt` captures the error instead of printing it.
    let result: CommandResult;
    try {
      result = command.run({
        args: operands,
        flags,
        argv,
        stdin: effectiveStdin,
        stdoutIsTerminal,
        session: this.session,
        fs: this.fs,
        exec: (nested) => this.executeQuietly(nested),
      });
    } catch (error) {
      result = toResult(error);
    }

    return this.applyOutputRedirections(stage, result);
  }

  /**
   * Applies a stage's redirections by modelling the two output descriptors.
   *
   * Each of stdout and stderr points either at the terminal or at a file, and
   * every redirection is applied **in the order it was written**. That order is
   * the whole difference between `cmd > out 2>&1`, which captures both streams,
   * and `cmd 2>&1 > out`, which captures only stdout and leaves the errors on
   * screen. Merging up front would have made those two identical, and the
   * second form is a classic mistake worth being able to reproduce.
   */
  private applyOutputRedirections(stage: Stage, result: CommandResult): CommandResult {
    /**
     * Where a descriptor points.
     *
     * `null` is the screen on its own channel. `'screen-as-stdout'` is also
     * the screen, reached by having been aimed at stdout while stdout still
     * pointed there — the distinction matters because a later `> file` moves
     * stdout and must leave this one behind.
     */
    type Target =
      null | { file: string; append: boolean } | 'screen-as-stdout' | 'screen-as-stderr';
    const isFile = (target: Target): target is { file: string; append: boolean } =>
      target !== null && typeof target !== 'string';
    let out: Target = null;
    let err: Target = null;

    for (const redirection of stage.redirections) {
      const { operator } = redirection;
      if (operator === '<') continue;

      // A duplication copies where the other descriptor points *right now*.
      if (operator === '2>&1') {
        err = isFile(out) ? { file: out.file, append: true } : 'screen-as-stdout';
        continue;
      }
      if (operator === '1>&2') {
        out = isFile(err) ? { file: err.file, append: true } : 'screen-as-stderr';
        continue;
      }

      const file = this.resolve(redirection.target);
      if (operator === '>' || operator === '>>') out = { file, append: operator === '>>' };
      else if (operator === '2>' || operator === '2>>') err = { file, append: operator === '2>>' };
      else {
        // `&>` is the only operator left: both streams to one file.
        out = { file, append: false };
        err = { file, append: true };
      }
    }

    const access = {
      user: this.session.user,
      elevated: this.session.elevated,
      command: 'bash',
    };
    const write = (target: Target, payload: string): string => {
      if (!isFile(target)) return payload;
      const body = payload.length > 0 && !payload.endsWith('\n') ? `${payload}\n` : payload;
      if (target.append) this.fs.appendFile(target.file, body, access);
      else this.fs.writeFile(target.file, body, access);
      return '';
    };

    // stdout is written first so that two streams sharing one file land in the
    // order they were produced.
    let stdout = write(out, result.stdout);
    let stderr = write(err, result.stderr);

    /*
     * A stream aimed at the screen through the other descriptor is carried on
     * that descriptor's channel. This is what makes `cmd 2>&1 | grep x` able
     * to search the error text — and, when stdout has since been sent to a
     * file, what leaves the error on screen instead of following it in.
     */
    if (err === 'screen-as-stdout') {
      stdout += stderr;
      stderr = '';
    } else if (out === 'screen-as-stderr') {
      stderr = stdout + stderr;
      stdout = '';
    }

    // Redirection changes where the output goes, not how long the command
    // takes — so the blocking duration has to survive being rebuilt here.
    return {
      stdout,
      stderr,
      code: result.code,
      ...(result.blocksForMs === undefined ? {} : { blocksForMs: result.blocksForMs }),
    };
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
