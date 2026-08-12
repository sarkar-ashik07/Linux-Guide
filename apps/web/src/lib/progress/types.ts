/**
 * The shape of a learner's saved progress.
 *
 * Versioned from the start: this lives in browser storage, which is
 * user-writable and long-lived, so it must be migratable and must fail closed
 * when it cannot be understood.
 */

export const PROGRESS_VERSION = 1;

export interface DrillRecord {
  /** The answer that passed, kept so the field can be repopulated on return. */
  answer: string;
  completedAt: number;
}

export interface LessonProgress {
  drills: Record<string, DrillRecord>;
  quiz: Record<string, boolean>;
  objectives: Record<string, boolean>;
  completedAt?: number;
}

export interface ReviewItem {
  lessonId: string;
  drillId: string;
  /** Index into the interval ladder. */
  step: number;
  dueAt: number;
}

export interface ProgressState {
  version: number;
  lessons: Record<string, LessonProgress>;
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
    reviews: {},
    streak: { days: 0, lastActiveOn: null },
  };
}

export function emptyLessonProgress(): LessonProgress {
  return { drills: {}, quiz: {}, objectives: {} };
}

/**
 * Structural validation of a value loaded from storage.
 *
 * Anything unrecognised is discarded rather than repaired — a half-understood
 * progress record would produce confusing lesson states that are harder to
 * diagnose than starting over.
 */
export function isProgressState(value: unknown): value is ProgressState {
  if (typeof value !== 'object' || value === null) return false;

  // Typed as unknown fields, not as Partial<ProgressState>: the value came from
  // storage, so asserting its shape before checking it would make the checks
  // look redundant to the compiler while still being necessary at runtime.
  const candidate = value as Record<string, unknown>;

  if (candidate.version !== PROGRESS_VERSION) return false;
  if (typeof candidate.lessons !== 'object' || candidate.lessons === null) return false;
  if (typeof candidate.reviews !== 'object' || candidate.reviews === null) return false;

  const streak = candidate.streak;
  if (typeof streak !== 'object' || streak === null) return false;
  return typeof (streak as Record<string, unknown>).days === 'number';
}
