/**
 * Session persistence.
 *
 * A learner who reloads mid-lesson should find their sandbox exactly as they
 * left it. The tree is plain JSON, so a snapshot is a `structuredClone` away
 * and stays forward-compatible via `version`.
 */

import type { DirectoryNode, ShellSession } from '../types';
import { cloneNode } from './node';

export const SNAPSHOT_VERSION = 1;

export interface SessionSnapshot {
  version: number;
  root: DirectoryNode;
  session: ShellSession;
}

export function createSnapshot(root: DirectoryNode, session: ShellSession): SessionSnapshot {
  return {
    version: SNAPSHOT_VERSION,
    root: cloneNode(root) as DirectoryNode,
    // The session is plain JSON data by construction, so a structural copy is
    // enough — and avoids depending on `structuredClone` being present.
    session: {
      ...session,
      user: { ...session.user, groups: [...session.user.groups] },
      env: { ...session.env },
      aliases: { ...session.aliases },
      history: [...session.history],
    },
  };
}

/**
 * Validates a snapshot's shape before it is trusted.
 *
 * Snapshots come from client storage, which is user-writable — a corrupt or
 * hand-edited value must fail closed and restart the sandbox rather than throw
 * deep inside a command.
 */
export function isValidSnapshot(value: unknown): value is SessionSnapshot {
  if (typeof value !== 'object' || value === null) return false;

  // Typed as unknown fields rather than Partial<SessionSnapshot>: the value
  // came from client storage, so asserting its shape before checking it would
  // make these checks look redundant to the compiler while still being
  // necessary at runtime.
  const candidate = value as Record<string, unknown>;
  if (candidate.version !== SNAPSHOT_VERSION) return false;

  const root = candidate.root;
  if (typeof root !== 'object' || root === null) return false;
  if ((root as Record<string, unknown>).kind !== 'directory') return false;

  const session = candidate.session;
  if (typeof session !== 'object' || session === null) return false;
  return typeof (session as Record<string, unknown>).cwd === 'string';
}
