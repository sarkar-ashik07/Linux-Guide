/**
 * Chapter 2 — Names and values.
 *
 * By the end: store a value, name it, know what kind of thing it is, and take
 * one from a person without being caught by what they hand you.
 *
 * The chapter answers a question Chapter 1 deliberately left open. There the
 * learner was told a bare word is a name Python goes looking for, and that it
 * stops when it finds nothing. Here they make names of their own.
 *
 * It is also the first chapter where a `trace` earns its place. A trace shows
 * variables changing, and until this chapter there were no variables — which is
 * why Chapter 1 has none, rather than because it forgot.
 *
 * The last three lessons are one argument in three parts, and the order is not
 * negotiable. Lesson 3 explains why `"12" + 1` fails, lesson 4 gives the repair
 * for a value you cannot retype, and lesson 5 hands the learner a value they
 * did not write and could not have retyped. Teaching `input()` before types
 * would mean explaining its trap with the vocabulary missing.
 *
 * The pacing is standard, heavy, standard, standard, heavy.
 *
 * Adding a lesson is two steps: create the file, add one import here.
 */

import type { PythonChapterInput } from '../../../python-types';
import givingAValueAName from './01-giving-a-value-a-name';
import changingWhatANamePointsAt from './02-changing-what-a-name-points-at';
import whatKindOfThingAValueIs from './03-what-kind-of-thing-a-value-is';
import turningOneKindIntoAnother from './04-turning-one-kind-into-another';
import askingAPersonSomething from './05-asking-a-person-something';
import test from './test';

export const LESSONS = [
  givingAValueAName,
  changingWhatANamePointsAt,
  whatKindOfThingAValueIs,
  turningOneKindIntoAnother,
  askingAPersonSomething,
];

const chapter: PythonChapterInput = {
  slug: 'names-and-values',
  title: 'Names and values',
  summary: 'Store a value, name it, know its type, and take one from a person.',
  goal: 'Keep a value under a name, know what kind of thing it is, and ask a person for one.',
  intro:
    'Every program so far has forgotten everything the moment it printed it. This chapter gives you somewhere to put a value and a name to reach it by. It also settles what the equals sign really does, which school maths will have taught you wrongly, and ends by letting a program ask a question — where the single most common beginner mistake in Python is waiting for you.',
  lessons: LESSONS,
  test,
};

export default chapter;
