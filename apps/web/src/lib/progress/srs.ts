/**
 * Spaced repetition.
 *
 * Pure functions of `(item, outcome, now)`, so the schedule is testable without
 * faking timers inside a component. Deliberately simpler than SM-2: the item
 * being scheduled is "can you type this command from memory", which is binary.
 * A five-point ease rating would be false precision.
 */

import type { ReviewItem } from './types';

/** Days between successive successful recalls. */
export const INTERVALS_IN_DAYS = [1, 3, 7, 21, 60] as const;

const DAY_IN_MS = 86_400_000;

export function reviewKey(lessonPath: string, drillId: string): string {
  return `${lessonPath}#${drillId}`;
}

/** Schedules the first review after a drill is first passed. */
export function scheduleFirstReview(lessonPath: string, drillId: string, now: number): ReviewItem {
  return {
    lessonPath,
    drillId,
    step: 0,
    dueAt: now + INTERVALS_IN_DAYS[0] * DAY_IN_MS,
  };
}

/** Advances an item after a successful cold recall. */
export function promote(item: ReviewItem, now: number): ReviewItem {
  const step = Math.min(item.step + 1, INTERVALS_IN_DAYS.length - 1);
  return { ...item, step, dueAt: now + (INTERVALS_IN_DAYS[step] ?? 60) * DAY_IN_MS };
}

/**
 * Resets an item after a failed recall.
 *
 * Back to the shortest interval rather than a partial penalty: if it could not
 * be produced from memory, it was not known, and pretending otherwise is how
 * learners end up with a green dashboard and no skills.
 */
export function demote(item: ReviewItem, now: number): ReviewItem {
  return { ...item, step: 0, dueAt: now + INTERVALS_IN_DAYS[0] * DAY_IN_MS };
}

export function isDue(item: ReviewItem, now: number): boolean {
  return item.dueAt <= now;
}

export function dueItems(reviews: Record<string, ReviewItem>, now: number): ReviewItem[] {
  return Object.values(reviews)
    .filter((item) => isDue(item, now))
    .sort((a, b) => a.dueAt - b.dueAt);
}

// ---------------------------------------------------------------------------
// Streaks
// ---------------------------------------------------------------------------

/** Local calendar date as `YYYY-MM-DD`. */
export function toDateKey(timestamp: number): string {
  const date = new Date(timestamp);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * Advances a streak for activity at `now`.
 *
 * Same day is a no-op, consecutive day increments, any longer gap restarts at
 * one. Computed from calendar dates rather than elapsed hours so that a session
 * at 11pm and one at 8am the next morning correctly count as two days.
 */
export function advanceStreak(
  streak: { days: number; lastActiveOn: string | null },
  now: number,
): { days: number; lastActiveOn: string } {
  const today = toDateKey(now);
  if (streak.lastActiveOn === today) {
    return { days: streak.days, lastActiveOn: today };
  }
  const yesterday = toDateKey(now - DAY_IN_MS);
  const days = streak.lastActiveOn === yesterday ? streak.days + 1 : 1;
  return { days, lastActiveOn: today };
}
