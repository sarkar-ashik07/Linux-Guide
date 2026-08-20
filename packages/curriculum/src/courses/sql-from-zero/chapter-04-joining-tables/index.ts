/**
 * Chapter 4 — Joining tables.
 *
 * Every query so far read one table. Most real questions do not fit in one, and
 * this is where the course stops being about syntax and starts being about
 * getting an answer that is right.
 *
 * Lesson 1 exists so that `ON` is never arbitrary. A learner who meets `JOIN`
 * without keys learns a spell; a learner who has followed `plan_id` to
 * `plans.id` by hand recognises the join as the same two steps written once.
 *
 * Lesson 5 is the Chapter 2 lesson 4 of this chapter: the one that stops a
 * confident wrong number being shipped. A join that multiplies rows produces no
 * error, and the figure it gives looks exactly as trustworthy as the right one.
 * The worked case does both damages at once — 985 rows for 816 real tickets,
 * out of 900 — because that is the honest shape of it. The safe counterexample
 * is taught alongside, so the rule is about direction rather than superstition.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below.
 */

import { defineSqlChapter } from '../../../authoring';
import whyDataLivesInSeveralTables from './01-why-data-lives-in-several-tables';
import matchingRowsAcrossTables from './02-matching-rows-across-tables';
import keepingTheRowsWithNoMatch from './03-keeping-the-rows-with-no-match';
import moreThanTwoTables from './04-more-than-two-tables';
import whenAJoinGoesWrong from './05-when-a-join-goes-wrong';
import test from './test';

export default defineSqlChapter({
  slug: 'joining-tables',
  title: 'Joining tables',
  goal: 'Answer a question that no single table could answer, and be sure the number is right.',
  intro:
    'The data is split across eight tables so that no fact is stored twice, which means the interesting questions all span more than one of them. This chapter is about following the pointers between tables: matching rows up, keeping the ones that match nothing, and chaining through a table you need but do not want. It ends with the join that silently doubles your numbers, which is the most expensive mistake in this course.',
  lessons: [
    whyDataLivesInSeveralTables,
    matchingRowsAcrossTables,
    keepingTheRowsWithNoMatch,
    moreThanTwoTables,
    whenAJoinGoesWrong,
  ],
  test,
});
