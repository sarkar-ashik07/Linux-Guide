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
