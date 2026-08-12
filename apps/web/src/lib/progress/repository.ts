/**
 * Progress persistence.
 *
 * Local-first by product decision: a beginner must be able to start learning
 * without creating an account. Nothing kills a first session faster than a
 * signup wall.
 *
 * When accounts arrive, a remote implementation slots in behind this interface
 * with local remaining the write-through cache, so the app keeps working
 * offline and on a plane.
 */

import { createEmptyProgress, isProgressState, type ProgressState } from './types';

export interface ProgressRepository {
  load(): Promise<ProgressState>;
  save(state: ProgressState): Promise<void>;
  clear(): Promise<void>;
}

const STORAGE_KEY = 'linuxguide.progress.v1';

export class LocalProgressRepository implements ProgressRepository {
  constructor(private readonly storage: Storage | null) {}

  load(): Promise<ProgressState> {
    if (!this.storage) return Promise.resolve(createEmptyProgress());
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (raw === null) return Promise.resolve(createEmptyProgress());
      const parsed: unknown = JSON.parse(raw);
      // Fail closed: an unrecognised record starts over rather than producing
      // confusing half-states that are harder to diagnose.
      return Promise.resolve(isProgressState(parsed) ? parsed : createEmptyProgress());
    } catch {
      return Promise.resolve(createEmptyProgress());
    }
  }

  save(state: ProgressState): Promise<void> {
    if (!this.storage) return Promise.resolve();
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Quota exceeded, or storage disabled in private browsing. Losing the
      // save is recoverable; crashing mid-lesson is not.
    }
    return Promise.resolve();
  }

  clear(): Promise<void> {
    try {
      this.storage?.removeItem(STORAGE_KEY);
    } catch {
      /* nothing useful to do */
    }
    return Promise.resolve();
  }
}

/** Returns a repository bound to browser storage, or a no-op one on the server. */
export function createProgressRepository(): ProgressRepository {
  const storage = typeof window === 'undefined' ? null : window.localStorage;
  return new LocalProgressRepository(storage);
}
