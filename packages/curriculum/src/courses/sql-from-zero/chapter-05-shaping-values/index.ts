/**
 * Chapter 5 — Shaping values.
 *
 * The first four chapters chose rows and columns. This one changes what is in
 * them on the way out, which is the difference between a query result and a
 * report somebody outside the team can read.
 *
 * It is also where three debts from earlier chapters are paid. Chapter 3 showed
 * `GROUP BY country` splitting into 23 groups for 16 countries and said the fix
 * was a text function here — `trim()` is it. Chapter 3 printed an average with
 * all seventeen digits and promised rounding later — `round()` is it. And
 * `max(company)` returning `harborview logistics ltd.` was explained and left
 * standing; `upper()` is the way round it.
 *
 * Every lesson but the first carries a failure that produces a number rather
 * than an error, and those are the reason the chapter is this long:
 *
 *   - `1 / 2` is `0`, so a rate built from two counts is zero for every row.
 *   - `date('2025-11-31')` is accepted and rolled forward to December.
 *   - `count(CASE WHEN ... THEN 1 ELSE 0 END)` is always the row count.
 *   - `CAST('banana' AS INTEGER)` is `0`, which vanishes into a total.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below.
 */

import { defineSqlChapter } from '../../../authoring';
import workingWithText from './01-working-with-text';
import workingWithNumbers from './02-working-with-numbers';
import workingWithDates from './03-working-with-dates';
import askingIf from './04-asking-if';
import typesAndComparingAcrossThem from './05-types-and-comparing-across-them';
import test from './test';

export default defineSqlChapter({
  slug: 'shaping-values',
  title: 'Shaping values',
  goal: 'Turn what is stored into what a report needs, without changing the meaning of it.',
  intro:
    'A stored value and a presentable one are rarely the same thing. This chapter is about the gap: joining text together, cleaning the whitespace that split a group two chapters ago, rounding a number, reading a month out of a date, and inventing a category that exists nowhere in the data. It also collects the mistakes that give you a number instead of an error, which are the ones worth being able to spot on sight.',
  lessons: [
    workingWithText,
    workingWithNumbers,
    workingWithDates,
    askingIf,
    typesAndComparingAcrossThem,
  ],
  test,
});
