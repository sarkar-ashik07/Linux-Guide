import { describe, expect, it } from 'vitest';
import {
  INTERVALS_IN_DAYS,
  advanceStreak,
  demote,
  dueItems,
  isDue,
  promote,
  reviewKey,
  scheduleFirstReview,
  toDateKey,
} from '@/lib/progress/srs';

const DAY = 86_400_000;

/**
 * Local time on purpose. A streak is measured in the learner's own calendar
 * days, so a UTC-based fixture would pass or fail depending on the machine's
 * timezone.
 */
const at = (year: number, month: number, day: number, hour: number): number =>
  new Date(year, month, day, hour, 0, 0, 0).getTime();

const NOW = at(2026, 7, 12, 9);

describe('scheduling', () => {
  it('schedules the first review one day out', () => {
    const item = scheduleFirstReview(
      'linux-basics/getting-started/what-is-linux',
      'print-username',
      NOW,
    );
    expect(item.step).toBe(0);
    expect(item.dueAt).toBe(NOW + DAY);
  });

  it('walks up the interval ladder on success', () => {
    let item = scheduleFirstReview('linux-basics/getting-started/what-is-linux', 'a', NOW);
    const gaps: number[] = [];
    for (let round = 1; round < INTERVALS_IN_DAYS.length; round += 1) {
      const at = item.dueAt;
      item = promote(item, at);
      gaps.push((item.dueAt - at) / DAY);
    }
    expect(gaps).toEqual([3, 7, 21, 60]);
  });

  it('stops at the longest interval instead of overflowing', () => {
    let item = scheduleFirstReview('linux-basics/getting-started/what-is-linux', 'a', NOW);
    for (let round = 0; round < 20; round += 1) item = promote(item, NOW);
    expect(item.step).toBe(INTERVALS_IN_DAYS.length - 1);
    expect(item.dueAt).toBe(NOW + 60 * DAY);
  });

  it('resets all the way to one day on a failed recall', () => {
    // Partial credit would let someone accumulate a green dashboard and no
    // skills, so a failure goes back to the start.
    let item = scheduleFirstReview('linux-basics/getting-started/what-is-linux', 'a', NOW);
    item = promote(promote(item, NOW), NOW);
    const failed = demote(item, NOW);
    expect(failed.step).toBe(0);
    expect(failed.dueAt).toBe(NOW + DAY);
  });
});

describe('due items', () => {
  it('treats an item as due at exactly its due time', () => {
    const item = scheduleFirstReview('linux-basics/getting-started/what-is-linux', 'a', NOW);
    expect(isDue(item, item.dueAt - 1)).toBe(false);
    expect(isDue(item, item.dueAt)).toBe(true);
  });

  it('returns due items oldest first', () => {
    const reviews = {
      late: {
        lessonPath: 'linux-basics/getting-started/what-is-linux',
        drillId: 'a',
        step: 0,
        dueAt: NOW - 5 * DAY,
      },
      recent: {
        lessonPath: 'linux-basics/getting-started/what-is-linux',
        drillId: 'b',
        step: 0,
        dueAt: NOW - DAY,
      },
      future: {
        lessonPath: 'linux-basics/getting-started/what-is-linux',
        drillId: 'c',
        step: 0,
        dueAt: NOW + DAY,
      },
    };
    expect(dueItems(reviews, NOW).map((item) => item.drillId)).toEqual(['a', 'b']);
  });
});

describe('review keys', () => {
  it('is unique per lesson and drill', () => {
    expect(reviewKey('linux-basics/getting-started/what-is-linux', 'a')).not.toBe(
      reviewKey('linux-basics/getting-started/opening-the-terminal', 'a'),
    );
  });
});

describe('streaks', () => {
  it('starts at one day', () => {
    expect(advanceStreak({ days: 0, lastActiveOn: null }, NOW).days).toBe(1);
  });

  it('does not double-count two sessions on the same day', () => {
    const first = advanceStreak({ days: 3, lastActiveOn: null }, NOW);
    const second = advanceStreak(first, NOW + 60_000);
    expect(second.days).toBe(first.days);
  });

  it('increments on a consecutive day', () => {
    const yesterday = { days: 4, lastActiveOn: toDateKey(at(2026, 7, 11, 9)) };
    expect(advanceStreak(yesterday, NOW).days).toBe(5);
  });

  it('restarts after a missed day', () => {
    const stale = { days: 12, lastActiveOn: toDateKey(at(2026, 7, 9, 9)) };
    expect(advanceStreak(stale, NOW).days).toBe(1);
  });

  it('counts calendar days, not elapsed hours', () => {
    // 11pm then 8am the next morning is nine hours apart, but two days.
    const first = advanceStreak({ days: 0, lastActiveOn: null }, at(2026, 7, 12, 23));
    expect(advanceStreak(first, at(2026, 7, 13, 8)).days).toBe(2);
  });
});
