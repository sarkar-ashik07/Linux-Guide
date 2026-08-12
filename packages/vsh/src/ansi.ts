/**
 * ANSI SGR helpers.
 *
 * The emulator emits real escape codes — the same ones `ls --color` produces —
 * rather than a bespoke markup. That keeps the engine honest, keeps output
 * copy-pasteable, and means the renderer is a general ANSI parser instead of a
 * pile of special cases.
 */

const ESC = '[';

export const RESET = `${ESC}0m`;

function wrap(code: number): (text: string) => string {
  return (text) => `${ESC}${code}m${text}${RESET}`;
}

export const bold = wrap(1);
export const dim = wrap(2);
export const red = wrap(31);
export const green = wrap(32);
export const yellow = wrap(33);
export const blue = wrap(34);
export const magenta = wrap(35);
export const cyan = wrap(36);

/** Directory colouring used by GNU coreutils: bold blue. */
export function directory(name: string): string {
  return `${ESC}1;34m${name}${RESET}`;
}

/** Executable colouring: bold green. */
export function executable(name: string): string {
  return `${ESC}1;32m${name}${RESET}`;
}

/** Symlink colouring: bold cyan. */
export function symlink(name: string): string {
  return `${ESC}1;36m${name}${RESET}`;
}

/** grep's match highlight: bold red on the matched span. */
export function match(text: string): string {
  return `${ESC}1;31m${text}${RESET}`;
}

// eslint-disable-next-line no-control-regex -- matching escape codes is the job
const ANSI_PATTERN = /\[[0-9;]*m/g;

/**
 * Removes escape codes.
 *
 * Objective checks and assertions run against stripped output so a lesson never
 * passes or fails because of colouring.
 */
export function stripAnsi(text: string): string {
  return text.replace(ANSI_PATTERN, '');
}
