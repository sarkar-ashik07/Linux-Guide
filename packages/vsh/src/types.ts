/**
 * Core value types for the shell emulator.
 *
 * Everything here is plain data so that a whole session can be structurally
 * cloned, serialised to JSON, diffed in a test, or shipped to a worker.
 */

// Type-only, so the cycle with filesystem.ts is erased at compile time.
import type { FileSystem } from './fs/filesystem';

// ---------------------------------------------------------------------------
// Filesystem
// ---------------------------------------------------------------------------

export type NodeKind = 'file' | 'directory' | 'symlink';

/** Octal permission string: three digits, or four when a special bit is set. */
export type Mode = string;

interface BaseNode {
  readonly kind: NodeKind;
  /** Octal mode, e.g. "755" or "4755" (setuid). */
  mode: Mode;
  owner: string;
  group: string;
  /** Epoch milliseconds. Fixed in fixtures so listings are deterministic. */
  mtime: number;
}

export interface FileNode extends BaseNode {
  readonly kind: 'file';
  content: string;
}

export interface DirectoryNode extends BaseNode {
  readonly kind: 'directory';
  children: Record<string, FsNode>;
}

export interface SymlinkNode extends BaseNode {
  readonly kind: 'symlink';
  /** Absolute target path. */
  target: string;
}

export type FsNode = FileNode | DirectoryNode | SymlinkNode;

// ---------------------------------------------------------------------------
// Shell session
// ---------------------------------------------------------------------------

export interface ShellUser {
  name: string;
  uid: number;
  gid: number;
  groups: string[];
  home: string;
}

export interface ShellSession {
  user: ShellUser;
  hostname: string;
  cwd: string;
  env: Record<string, string>;
  aliases: Record<string, string>;
  history: string[];
  /** Exit status of the previous pipeline, exposed to scripts as `$?`. */
  lastStatus: number;
  /** Set by `set -e`: a script stops at its first failing line. */
  exitOnError?: boolean;
  /**
   * True while a single command runs under `sudo`. Reset before every new
   * top-level line so elevation never leaks between commands.
   */
  elevated: boolean;
}

// ---------------------------------------------------------------------------
// Command contract
// ---------------------------------------------------------------------------

export interface ParsedFlags {
  /** Single-character flags, e.g. `-la` yields `{ l: true, a: true }`. */
  short: Record<string, boolean>;
  /** Long flags, e.g. `--all` or `--color=never`. */
  long: Record<string, string | true>;
  /** Values captured for flags declared as taking an argument, e.g. `-n 5`. */
  values: Record<string, string>;
}

export interface CommandContext {
  /** Positional arguments after flag extraction and glob expansion. */
  args: string[];
  flags: ParsedFlags;
  /** Raw argv (including flags), for the few commands that need it. */
  argv: string[];
  stdin: string;
  /**
   * False when stdout is piped onward or redirected into a file.
   *
   * Real tools change shape for this: `ls` prints columns to a screen and one
   * name per line to anything else, which is why `ls | wc -l` counts files.
   */
  stdoutIsTerminal: boolean;
  session: ShellSession;
  fs: FileSystem;
  /** Runs a nested command line — used by `sudo` and by tests. */
  exec: (line: string) => CommandResult;
}

export interface CommandResult {
  stdout: string;
  stderr: string;
  /** POSIX exit status. 0 is success. */
  code: number;
  /**
   * How long this command would block, in milliseconds.
   *
   * The engine stays synchronous — it reports the duration rather than waiting
   * it out, and the terminal decides how to honour it. That keeps every command
   * a pure function while still letting a learner watch something run and press
   * `Ctrl-C` to stop it, which is otherwise impossible to practise.
   */
  blocksForMs?: number;
}

export interface CommandSpec {
  name: string;
  /** One-line description shown by `help`. */
  summary: string;
  synopsis: string;
  /**
   * Flags that consume the following argv entry, e.g. `['n']` for `head -n 5`.
   * Declared up front so the parser never has to guess.
   */
  valueFlags?: readonly string[];
  /**
   * Every short flag this command implements.
   *
   * The default is the empty list, and that default is the whole point: a flag
   * that is not named here is **refused**, not ignored. Before this existed the
   * parser accepted anything and handed the command a flag it never read, so
   * `ls -S` silently returned unsorted output and `grep -w` silently matched
   * mid-word — confident, wrong answers that a learner had no way to detect.
   *
   * Failing closed converts an unbounded correctness problem into a bounded
   * one: the only behaviour that has to be right is the behaviour listed here.
   */
  knownFlags?: readonly string[];
  /** Long flags this command implements, without the leading `--`. */
  knownLongFlags?: readonly string[];
  /**
   * Set when the command reads `ctx.argv` itself and the shell must not police
   * it — `sudo ls -l` and `xargs grep -n` carry another command's flags, and
   * `find` writes its tests as `-name`. Each one validates its own input.
   */
  ownArgv?: boolean;
  /** Commands that read stdin when given no file operand. */
  readsStdin?: boolean;
  run(ctx: CommandContext): CommandResult;
}

// ---------------------------------------------------------------------------
// Output rendering
// ---------------------------------------------------------------------------

/**
 * Semantic classification of an output span. The UI maps these to colours; the
 * engine never emits presentation details of its own.
 */
export type SpanKind =
  'plain' | 'directory' | 'executable' | 'symlink' | 'match' | 'error' | 'hint' | 'success';

export interface OutputSpan {
  text: string;
  kind: SpanKind;
}

export interface OutputLine {
  spans: OutputSpan[];
}
