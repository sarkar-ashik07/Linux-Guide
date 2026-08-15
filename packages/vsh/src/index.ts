/**
 * @linuxguide/vsh — a deterministic Linux shell emulator.
 *
 * The engine has no DOM, no timers and no I/O: every command is a pure
 * function from (arguments, filesystem, session) to (stdout, stderr, code).
 * That is what lets the curriculum assert on real behaviour in unit tests
 * rather than on screenshots.
 *
 * @example
 * const shell = createLabShell();
 * shell.execute('ls -la /etc').stdout;
 */

export { Shell, type ShellOptions } from './shell';
export { complete, type Completion } from './complete';
export { FileSystem, type AccessOptions } from './fs/filesystem';
export {
  createFile,
  createDirectory,
  createSymlink,
  isDirectory,
  isFile,
  isSymlink,
  sizeOf,
} from './fs/node';
export * as path from './fs/path';
export {
  applyMode,
  applySymbolicMode,
  formatModeString,
  isExecutable,
  isSetuid,
  isSetgid,
  isSticky,
  parseMode,
} from './fs/permissions';
export {
  createSnapshot,
  isValidSnapshot,
  SNAPSHOT_VERSION,
  type SessionSnapshot,
} from './fs/serialize';
export * as ansi from './ansi';
export { stripAnsi } from './ansi';
export { getManPage, listManPages } from './manpages';
export { allCommands, getCommand, listCommands, COMMAND_GROUPS } from './commands/index';
export {
  ShellError,
  NotFoundError,
  NotADirectoryError,
  IsADirectoryError,
  PermissionDeniedError,
  CommandNotFoundError,
  UsageError,
} from './errors';
export type {
  CommandContext,
  CommandResult,
  CommandSpec,
  DirectoryNode,
  FileNode,
  FsNode,
  ShellSession,
  ShellUser,
  SymlinkNode,
} from './types';

import { createLabFilesystem } from './fixtures/lab';
import { Shell, type ShellOptions } from './shell';

/**
 * Creates a shell backed by the standard Linux sandbox.
 *
 * This is the entry point the app and every lesson should use, so that a
 * learner's sandbox is identical everywhere.
 */
export function createLabShell(options: Omit<ShellOptions, 'root'> = {}): Shell {
  return new Shell({ ...options, root: createLabFilesystem() });
}
