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

import { createEmptyProgress, migrateProgress, type ProgressState } from './types';

export interface ProgressRepository {
  load(): Promise<ProgressState>;
  save(state: ProgressState): Promise<void>;
  clear(): Promise<void>;
}

/**
 * One key across versions.
 *
 * Versioning inside the record rather than in the key is what makes migration
 * possible at all — a new key would simply orphan the old data with nothing
 * able to read it.
 */
const STORAGE_KEY = 'linuxguide.progress';

/** Where versions 1 and 2 of the record were written before the key was unified. */
const LEGACY_KEYS = ['linuxguide.progress.v1'];

export class LocalProgressRepository implements ProgressRepository {
  constructor(private readonly storage: Storage | null) {}

  load(): Promise<ProgressState> {
    if (!this.storage) return Promise.resolve(createEmptyProgress());
    try {
      const raw = this.read();
      if (raw === null) return Promise.resolve(createEmptyProgress());
      // Migrated rather than discarded: an old record still says how many days
      // in a row this person turned up, and that is worth carrying forward.
      return Promise.resolve(migrateProgress(JSON.parse(raw)));
    } catch {
      return Promise.resolve(createEmptyProgress());
    }
  }

  /** Current key first, then any key an earlier version wrote to. */
  private read(): string | null {
    const current = this.storage?.getItem(STORAGE_KEY);
    if (current !== null && current !== undefined) return current;

    for (const key of LEGACY_KEYS) {
      const legacy = this.storage?.getItem(key);
      if (legacy !== null && legacy !== undefined) return legacy;
    }
    return null;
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
      // Or the next load would migrate the old record straight back in.
      for (const key of LEGACY_KEYS) this.storage?.removeItem(key);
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
