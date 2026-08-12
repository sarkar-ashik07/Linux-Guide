/**
 * Test paper generation.
 *
 * Pure functions, kept out of the component because the answer remapping below
 * is the one piece of this feature that fails silently: if `answer` is not
 * moved along with its option, the test marks correct answers wrong and the
 * learner is locked out of the next chapter with no way to tell why.
 */

import type { TestItem } from '@linuxguide/curriculum';

/**
 * Deterministic shuffle.
 *
 * Seeded rather than random so a re-render mid-test does not reorder the
 * questions under the learner's cursor; the seed only changes on a retake.
 */
export function shuffle<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  let state = seed * 9301 + 49297;
  for (let index = result.length - 1; index > 0; index -= 1) {
    state = (state * 9301 + 49297) % 233280;
    const swap = Math.floor((state / 233280) * (index + 1));
    [result[index], result[swap]] = [result[swap]!, result[index]!];
  }
  return result;
}

/**
 * Shuffles the questions **and** the options inside each one.
 *
 * Shuffling questions alone is not enough. Authors naturally write the correct
 * option first and then invent the wrong ones, which is how every answer in a
 * test ends up being "a" — and a gate needing 100% that can be passed by
 * clicking the first option every time is not a gate at all.
 *
 * Doing it here rather than asking authors to vary the order by hand means the
 * property holds for every test ever written, including ones added later by
 * someone who has not read this comment.
 */
export function prepareTest(items: readonly TestItem[], seed: number): TestItem[] {
  return shuffle(items, seed).map((item, index) => {
    if (item.kind !== 'quiz') return item;

    // A different sub-seed per question, or every question would be permuted
    // identically and the pattern would move rather than disappear.
    const order = shuffle(
      item.options.map((_, optionIndex) => optionIndex),
      seed * 31 + index + 1,
    );

    return {
      ...item,
      options: order.map((optionIndex) => item.options[optionIndex]!),
      // Follows its option to the new position. Getting this wrong marks every
      // correct answer as incorrect.
      answer: order.indexOf(item.answer),
    };
  });
}
