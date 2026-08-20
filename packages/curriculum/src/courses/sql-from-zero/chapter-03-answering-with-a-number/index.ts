/**
 * Chapter 3 — Answering with a number.
 *
 * Chapters 1 and 2 returned rows. This one returns answers, which is the point
 * at which a learner stops browsing a table and starts reporting on it.
 *
 * The chapter is built to arrive at lesson 5. Every refusal in lessons 3 and 4
 * — a count rejected by `WHERE`, a name that exists in one place and not
 * another — is the same fact from a different side: a query is not performed in
 * the order it is written. Teaching that first would make it six words to
 * memorise. Teaching it last makes it an explanation for things that have
 * already happened to them.
 *
 * Lesson 3 carries the split group. The dataset holds countries with trailing
 * spaces, so grouping by country returns 23 rows for 16 countries. That has to
 * be taught rather than discovered, because a learner meeting it alone
 * concludes the database is broken. It is the honest shape of real data, and
 * grouping is usually how anybody finds out it is there.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below.
 */

import { defineSqlChapter } from '../../../authoring';
import countingRows from './01-counting-rows';
import addingThingsUp from './02-adding-things-up';
import oneAnswerPerGroup from './03-one-answer-per-group';
import filteringTheGroups from './04-filtering-the-groups';
import theOrderItReallyRunsIn from './05-the-order-it-really-runs-in';
import milestone from './milestone';
import test from './test';

export default defineSqlChapter({
  slug: 'answering-with-a-number',
  title: 'Answering with a number',
  goal: 'Turn a table full of rows into the handful of numbers somebody asked for.',
  intro:
    'Most questions put to a database are not "which rows" but "how many", "how much" and "which category is worst". This chapter is about folding rows into answers: counting them, totalling them, splitting them into groups, and dropping the groups that do not matter. It ends with the order a query is really performed in, which explains every error the chapter made you meet.',
  lessons: [
    countingRows,
    addingThingsUp,
    oneAnswerPerGroup,
    filteringTheGroups,
    theOrderItReallyRunsIn,
  ],
  test,
  milestone,
});
