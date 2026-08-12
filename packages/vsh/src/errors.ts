/**
 * Errors that model real shell failure modes.
 *
 * Commands throw these; the executor converts them into a `CommandResult` with
 * a non-zero exit code and a message on stderr, exactly as a real shell would.
 */

export class ShellError extends Error {
  constructor(
    message: string,
    readonly code = 1,
  ) {
    super(message);
    this.name = 'ShellError';
  }
}

/** ENOENT — the path does not exist. */
export class NotFoundError extends ShellError {
  constructor(command: string, path: string) {
    super(`${command}: ${path}: No such file or directory`, 1);
    this.name = 'NotFoundError';
  }
}

/** ENOTDIR — a path component that must be a directory is not one. */
export class NotADirectoryError extends ShellError {
  constructor(command: string, path: string) {
    super(`${command}: ${path}: Not a directory`, 1);
    this.name = 'NotADirectoryError';
  }
}

/** EISDIR — a directory was given where a file is required. */
export class IsADirectoryError extends ShellError {
  constructor(command: string, path: string) {
    super(`${command}: ${path}: Is a directory`, 1);
    this.name = 'IsADirectoryError';
  }
}

/** EACCES — the permission bits deny this operation for the current user. */
export class PermissionDeniedError extends ShellError {
  constructor(command: string, path: string) {
    super(`${command}: ${path}: Permission denied`, 1);
    this.name = 'PermissionDeniedError';
  }
}

/** EEXIST — refusing to clobber an existing entry. */
export class AlreadyExistsError extends ShellError {
  constructor(command: string, path: string) {
    super(`${command}: ${path}: File exists`, 1);
    this.name = 'AlreadyExistsError';
  }
}

export class UsageError extends ShellError {
  constructor(message: string) {
    super(message, 2);
    this.name = 'UsageError';
  }
}

export class CommandNotFoundError extends ShellError {
  constructor(name: string) {
    super(`${name}: command not found`, 127);
    this.name = 'CommandNotFoundError';
  }
}
