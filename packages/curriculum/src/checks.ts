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

import { isDirectory, isExecutable, listCommands, type Shell } from '@linuxguide/vsh';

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

/**
 * The line a terminal reports when `Ctrl-C` stops a running command.
 *
 * Not a command, and no command may be named this, so nothing else can match
 * it. A lab solution may contain `^C` for the same reason: the gate presents it
 * to the objectives without trying to execute it.
 */
export const INTERRUPT_LINE = '^C';

/**
 * Whether the learner pressed `Ctrl-C` to stop something.
 *
 * Chapter 1 calls this the most important key on the keyboard, so it has to be
 * possible to check that they actually pressed it rather than only read about
 * it. The terminal reports the interrupt through the same channel as a command.
 */
export function wasInterrupted(line: string): boolean {
  return line.trim() === INTERRUPT_LINE;
}

/**
 * Whether this session's history holds a name that is not a command.
 *
 * For the objective that asks a learner to find their own mistake. The mistake
 * is whatever they happened to type, so this looks for *any* unrecognised name
 * rather than one particular typo the author guessed in advance — which is the
 * difference between a goal a learner can reach and one only the solution can.
 */
export function historyHasUnknownCommand(shell: Shell): boolean {
  const known = new Set([...listCommands(), ...Object.keys(shell.session.aliases)]);
  return shell.session.history.some((entry) => {
    const name = entry.trim().split(/\s+/)[0];
    return name !== undefined && name.length > 0 && !known.has(name);
  });
}
