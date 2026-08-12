/**
 * Predicates for terminal objectives.
 *
 * Objectives should assert on **state**, not on the text a learner typed.
 * Matching a command string teaches copying; matching an outcome teaches Linux,
 * and lets someone reach the goal by a route the author never thought of.
 *
 * Every helper swallows filesystem errors and returns false, so a check can be
 * written without defensive try/catch at every call site.
 */

import { isDirectory, isExecutable, type Shell } from '@linuxguide/vsh';

export function pathExists(shell: Shell, path: string): boolean {
  try {
    return shell.fs.lookup(path) !== null;
  } catch {
    return false;
  }
}

export function isDirectoryAt(shell: Shell, path: string): boolean {
  try {
    const node = shell.fs.lookup(path);
    return node !== null && isDirectory(node);
  } catch {
    return false;
  }
}

export function isFileAt(shell: Shell, path: string): boolean {
  try {
    return shell.fs.statFile(path) !== null;
  } catch {
    return false;
  }
}

export function fileContains(shell: Shell, path: string, needle: string): boolean {
  try {
    return shell.fs.statFile(path)?.content.includes(needle) ?? false;
  } catch {
    return false;
  }
}

export function isExecutableAt(shell: Shell, path: string): boolean {
  try {
    const node = shell.fs.lookup(path);
    return node !== null && isExecutable(node);
  } catch {
    return false;
  }
}

export function modeIs(shell: Shell, path: string, mode: string): boolean {
  try {
    return shell.fs.lookup(path, { followSymlinks: false })?.mode === mode;
  } catch {
    return false;
  }
}

export function cwdIs(shell: Shell, path: string): boolean {
  return shell.session.cwd === path;
}

/** Case-insensitive substring test against command output. */
export function outputContains(output: string, needle: string): boolean {
  return output.toLowerCase().includes(needle.toLowerCase());
}

/**
 * Case-insensitive substring test against an error message.
 *
 * Errors arrive on a separate stream from normal output, so a check written
 * against `output` will never see "command not found" or "Permission denied".
 * Use this one when the objective is to *provoke* an error and read it.
 */
export function errorContains(errorOutput: string, needle: string): boolean {
  return errorOutput.toLowerCase().includes(needle.toLowerCase());
}

/** Matches the command the learner ran, for the rare goal that is about form. */
export function commandMatches(line: string, pattern: RegExp): boolean {
  return pattern.test(line.trim().replace(/\s+/g, ' '));
}
