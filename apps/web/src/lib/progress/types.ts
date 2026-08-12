/**
 * The shape of a learner's saved progress.
 *
 * This lives in browser storage, which is user-writable and long-lived, so it
 * is versioned and validated on every load. Everything is keyed by content
 * path — `linux-basics/getting-started/reading-the-prompt` — the same string
 * used as the URL, so there is one name for a thing across the whole system.
 */

import type { ContentPath, LessonStep } from '@linuxguide/curriculum';

export const PROGRESS_VERSION = 2;

export interface DrillRecord {
  /** The answer that passed, kept so the field can be repopulated on return. */
  answer: string;
  at: number;
}

export interface LessonProgress {
  drills: Record<string, DrillRecord>;
  quiz: Record<string, boolean>;
  objectives: Record<string, boolean>;
  /** The step the learner was last on, so returning resumes where they left. */
  lastStep?: LessonStep;
  completedAt?: number;
}

/** The outcome of one attempt at a chapter test. */
export interface TestAttempt {
  at: number;
  correct: number;
  total: number;
  /**
   * Ids answered wrongly. Kept so a failure screen can name the lessons worth
   * revisiting instead of only saying "try again".
   */
  wrongIds: string[];
}

export interface TestProgress {
  attempts: number;
  passedAt?: number;
  lastAttempt?: TestAttempt;
}

export interface ReviewItem {
  lessonPath: ContentPath;
  drillId: string;
  /** Index into the interval ladder. */
  step: number;
  dueAt: number;
}

export interface ProgressState {
  version: number;
  lessons: Record<ContentPath, LessonProgress>;
  tests: Record<ContentPath, TestProgress>;
  reviews: Record<string, ReviewItem>;
  streak: {
    days: number;
    /** ISO date (YYYY-MM-DD) of the last day something was completed. */
    lastActiveOn: string | null;
  };
}

export function createEmptyProgress(): ProgressState {
  return {
    version: PROGRESS_VERSION,
    lessons: {},
    tests: {},
    reviews: {},
    streak: { days: 0, lastActiveOn: null },
  };
}

export function emptyLessonProgress(): LessonProgress {
  return { drills: {}, quiz: {}, objectives: {} };
}

export function emptyTestProgress(): TestProgress {
  return { attempts: 0 };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Structural validation of a current-version record. */
export function isProgressState(value: unknown): value is ProgressState {
  if (!isObject(value)) return false;
  if (value.version !== PROGRESS_VERSION) return false;
  if (!isObject(value.lessons) || !isObject(value.tests) || !isObject(value.reviews)) return false;
  return isObject(value.streak) && typeof value.streak.days === 'number';
}

/**
 * Brings a stored record up to the current version.
 *
 * Version 1 keyed everything by lesson ids (`00-010`) against a curriculum that
 * no longer exists, so those records cannot be re-pointed at anything real and
 * are dropped. The streak survives, because the number of consecutive days
 * someone showed up is true regardless of what they were studying — and
 * silently resetting it is the one thing guaranteed to be noticed.
 *
 * Anything unrecognised starts over rather than being repaired: a
 * half-understood record produces confusing lesson states that are harder to
 * diagnose than an empty one.
 */
export function migrateProgress(value: unknown): ProgressState {
  if (isProgressState(value)) return value;

  const fresh = createEmptyProgress();
  if (!isObject(value) || value.version !== 1) return fresh;

  const streak = value.streak;
  if (!isObject(streak) || typeof streak.days !== 'number') return fresh;

  const lastActiveOn = typeof streak.lastActiveOn === 'string' ? streak.lastActiveOn : null;
  return { ...fresh, streak: { days: streak.days, lastActiveOn } };
}
