/**
 * Chapter 2 — Asking for less.
 *
 * Chapter 1 got rows out of a table. This one asks for some of them, which is
 * where a query stops being a dump and starts being a question.
 *
 * Lesson 4 is the reason the chapter is ordered this way. `NULL` silently
 * corrupts `COUNT(column)` in Chapter 3 and `LEFT JOIN` in Chapter 4, so it has
 * to land before either — and it is the idea self-taught analysts most often
 * carry a wrong model of for years.
 *
 * Two of the five lessons are about mistakes that return rows instead of
 * errors: an unbracketed `AND`, and a `!=` that drops the empty boxes. Those
 * are the expensive ones, because nothing tells you they happened.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below.
 */

import { defineSqlChapter } from '../../../authoring';
import onlyTheRowsYouWant from './01-only-the-rows-you-want';
import moreThanOneCondition from './02-more-than-one-condition';
import matchingASetOrAPattern from './03-matching-a-set-or-a-pattern';
import theEmptyBox from './04-the-empty-box';
import theSameRowTwice from './05-the-same-row-twice';
import test from './test';

export default defineSqlChapter({
  slug: 'asking-for-less',
  title: 'Asking for less',
  goal: 'Filter a table down to exactly the rows you meant.',
  intro:
    'A query that returns every row answers nothing. This chapter is about conditions: keeping the rows you want, combining conditions without changing what they mean, and handling the boxes that are empty. Two of the mistakes here return rows rather than errors, which is what makes them worth a lesson each.',
  lessons: [
    onlyTheRowsYouWant,
    moreThanOneCondition,
    matchingASetOrAPattern,
    theEmptyBox,
    theSameRowTwice,
  ],
  test,
});
