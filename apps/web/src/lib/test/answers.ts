/**
 * Answer semantics for a chapter test.
 *
 * Pure and separate from the component because these two predicates decide
 * whether a learner can move on and whether they passed — the two things that
 * must never be wrong.
 */

import { drillAccepts, type TestItem } from '@linuxguide/curriculum';

/** What a learner has entered for one item: an option index, or typed text. */
export type Answer = string | number | undefined;

/**
 * Whether an item counts as answered.
 *
 * Gates the Next button, so it decides when someone is allowed to move on.
 *
 * Two traps: option index `0` is a real choice, so this cannot be a truthiness
 * check; and a command box clicked into but left empty is not an answer, so
 * whitespace alone must not unlock anything.
 */
export function isAnswered(value: Answer): boolean {
  if (typeof value === 'number') return true;
  return typeof value === 'string' && value.trim() !== '';
}

/** Whether an answer is the right one. Used only after the test is submitted. */
export function isCorrect(item: TestItem, value: Answer): boolean {
  if (!isAnswered(value)) return false;
  return item.kind === 'command'
    ? typeof value === 'string' && drillAccepts(item, value)
    : value === item.answer;
}
