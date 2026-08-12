/**
 * Permission-bit arithmetic.
 *
 * This module is the one place that knows how Linux mode bits work, because
 * teaching them correctly is a core goal of the product — a lesson that
 * demonstrates `chmod u+x` against a wrong model is worse than no lesson.
 */

import type { FsNode, Mode, ShellUser } from '../types';

const RWX = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'] as const;

export const READ = 4;
export const WRITE = 2;
export const EXECUTE = 1;

export interface ModeBits {
  /** Setuid (4), setgid (2), sticky (1); 0 when no special bit is set. */
  special: number;
  user: number;
  group: number;
  other: number;
}

/** Parses an octal mode string into its component triads. */
export function parseMode(mode: Mode): ModeBits {
  const padded = mode.length >= 4 ? mode.slice(-4) : `0${mode.padStart(3, '0')}`;
  return {
    special: Number(padded[0] ?? '0'),
    user: Number(padded[1] ?? '0'),
    group: Number(padded[2] ?? '0'),
    other: Number(padded[3] ?? '0'),
  };
}

/** Renders mode bits back to the shortest correct octal string. */
export function formatMode(bits: ModeBits): Mode {
  const base = `${bits.user}${bits.group}${bits.other}`;
  return bits.special === 0 ? base : `${bits.special}${base}`;
}

export function isSetuid(mode: Mode): boolean {
  return (parseMode(mode).special & 4) !== 0;
}

export function isSetgid(mode: Mode): boolean {
  return (parseMode(mode).special & 2) !== 0;
}

export function isSticky(mode: Mode): boolean {
  return (parseMode(mode).special & 1) !== 0;
}

/**
 * Renders the ten-character string `ls -l` shows, e.g. `-rwsr-xr-x`.
 *
 * A setuid bit displays as `s` over an existing `x`, and as a capital `S` when
 * the execute bit is absent — the detail that tells you a file is misconfigured.
 */
export function formatModeString(node: FsNode): string {
  if (node.kind === 'symlink') return 'lrwxrwxrwx';

  const bits = parseMode(node.mode);
  const triads: string[] = [
    RWX[bits.user] ?? '---',
    RWX[bits.group] ?? '---',
    RWX[bits.other] ?? '---',
  ];

  const applySpecial = (index: number, flag: number, lower: string, upper: string): void => {
    if ((bits.special & flag) === 0) return;
    const triad = triads[index] ?? '---';
    triads[index] = triad.slice(0, 2) + (triad[2] === 'x' ? lower : upper);
  };
  applySpecial(0, 4, 's', 'S');
  applySpecial(1, 2, 's', 'S');
  applySpecial(2, 1, 't', 'T');

  const type = node.kind === 'directory' ? 'd' : '-';
  return type + triads.join('');
}

/** True when the file has an execute bit set for anybody. */
export function isExecutable(node: FsNode): boolean {
  if (node.kind !== 'file') return false;
  const bits = parseMode(node.mode);
  return (
    (bits.user & EXECUTE) !== 0 || (bits.group & EXECUTE) !== 0 || (bits.other & EXECUTE) !== 0
  );
}

/**
 * Which permission triad applies to `user` for `node`.
 *
 * Real Linux checks owner, then group, then other, and stops at the first
 * match — it does not fall through to a more permissive triad. That surprises
 * people, so the emulator models it exactly.
 */
export function effectivePermission(node: FsNode, user: ShellUser): number {
  const bits = parseMode(node.mode);
  if (node.owner === user.name) return bits.user;
  if (user.groups.includes(node.group)) return bits.group;
  return bits.other;
}

export function canRead(node: FsNode, user: ShellUser, elevated: boolean): boolean {
  if (elevated || user.uid === 0) return true;
  return (effectivePermission(node, user) & READ) !== 0;
}

export function canWrite(node: FsNode, user: ShellUser, elevated: boolean): boolean {
  if (elevated || user.uid === 0) return true;
  return (effectivePermission(node, user) & WRITE) !== 0;
}

/** For a directory this is the right to traverse into it, not to list it. */
export function canExecute(node: FsNode, user: ShellUser, elevated: boolean): boolean {
  if (elevated || user.uid === 0) return true;
  return (effectivePermission(node, user) & EXECUTE) !== 0;
}

const SYMBOLIC = /^([ugoa]*)([+\-=])([rwxst]*)$/;

/**
 * Applies one symbolic mode clause such as `u+x`, `go-w` or `a=r`.
 *
 * Returns the new octal mode, or `null` when the clause is malformed — callers
 * surface that as `chmod: invalid mode`.
 */
export function applySymbolicMode(current: Mode, clause: string): Mode | null {
  const match = SYMBOLIC.exec(clause);
  if (!match) return null;

  const [, whoRaw = '', operator = '+', permsRaw = ''] = match;
  const who = whoRaw === '' || whoRaw === 'a' ? 'ugo' : whoRaw;
  const bits = parseMode(current);

  let delta = 0;
  if (permsRaw.includes('r')) delta |= READ;
  if (permsRaw.includes('w')) delta |= WRITE;
  if (permsRaw.includes('x')) delta |= EXECUTE;

  const targets: (keyof Pick<ModeBits, 'user' | 'group' | 'other'>)[] = [];
  if (who.includes('u')) targets.push('user');
  if (who.includes('g')) targets.push('group');
  if (who.includes('o')) targets.push('other');

  for (const target of targets) {
    const value = bits[target];
    if (operator === '+') bits[target] = value | delta;
    else if (operator === '-') bits[target] = value & ~delta;
    else bits[target] = delta;
  }

  // s on user means setuid, s on group means setgid, t means sticky.
  if (permsRaw.includes('s')) {
    let special = bits.special;
    if (who.includes('u')) special = operator === '-' ? special & ~4 : special | 4;
    if (who.includes('g')) special = operator === '-' ? special & ~2 : special | 2;
    bits.special = special;
  }
  if (permsRaw.includes('t')) {
    bits.special = operator === '-' ? bits.special & ~1 : bits.special | 1;
  }

  return formatMode(bits);
}

const OCTAL = /^[0-7]{3,4}$/;

export function isOctalMode(mode: string): boolean {
  return OCTAL.test(mode);
}

/**
 * Applies a full chmod argument: either octal (`755`) or one or more
 * comma-separated symbolic clauses (`u+x,go-w`).
 */
export function applyMode(current: Mode, argument: string): Mode | null {
  if (isOctalMode(argument)) return argument;

  let mode = current;
  for (const clause of argument.split(',')) {
    const next = applySymbolicMode(mode, clause);
    if (next === null) return null;
    mode = next;
  }
  return mode;
}
