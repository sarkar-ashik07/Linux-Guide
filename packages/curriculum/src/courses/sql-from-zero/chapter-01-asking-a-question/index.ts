/**
 * Chapter 1 — Asking a database a question.
 *
 * The learner has never written a query. This chapter's only job is to get rows
 * out of a table and make the result readable: choose the columns, choose the
 * order, and understand what came back.
 *
 * Nothing here changes a single row. Every query reads, so nothing a learner
 * types can go wrong in a way that matters — confidence first, the same
 * argument as Chapter 1 of Linux Basics.
 *
 * Lesson 4 carries the chapter. `LIMIT` without `ORDER BY` is the first mistake
 * that produces a wrong answer rather than an error, and lesson 5 then meets
 * the missing comma, which produces no message at all.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below. Lesson numbers come from this array's order.
 */

import { defineSqlChapter } from '../../../authoring';
import whatADatabaseIs from './01-what-a-database-is';
import yourFirstQuery from './02-your-first-query';
import choosingColumns from './03-choosing-columns';
import puttingRowsInOrder from './04-putting-rows-in-order';
import whenAQueryGoesWrong from './05-when-a-query-goes-wrong';
import test from './test';

export default defineSqlChapter({
  slug: 'asking-a-question',
  title: 'Asking a database a question',
  goal: 'Get rows out of a table and read what came back.',
  intro:
    'You have never written a query before. That is fine. This chapter shows you what a database holds, gets you asking it for rows, and teaches you to read both the answer and the error when there is one. Nothing here changes any data.',
  lessons: [
    whatADatabaseIs,
    yourFirstQuery,
    choosingColumns,
    puttingRowsInOrder,
    whenAQueryGoesWrong,
  ],
  test,
});
