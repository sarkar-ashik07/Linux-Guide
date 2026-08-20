/**
 * Chapter 3 — Text.
 *
 * By the end: build, slice and reshape any piece of text.
 *
 * **Reshaped from the roadmap's first plan, and the reason is worth recording.**
 * That plan opened with "strings and quotes" and followed with "joining and
 * repeating". Both were written before Chapter 1 grew from four lessons to six
 * and before Chapter 2 was written, and between them those two chapters now
 * teach:
 *
 * - what quotes mean, the word `str`, single versus double, and the apostrophe
 *   trick (Chapter 1 lesson 2);
 * - `+` joining text and `*` repeating it, and the `TypeError` from mixing
 *   text with a number (Chapter 2 lesson 3);
 * - `str()`, and building a sentence by joining (Chapter 2 lesson 4).
 *
 * Reteaching that would be two screens of free pass at the start of a chapter.
 * What survived from lesson 1 of the old plan is the part Chapter 1 could not
 * reach — characters that cannot be typed between quotes at all — and that is
 * the lesson now standing first.
 *
 * The pacing is standard, standard, heavy, standard, heavy.
 */

import type { PythonChapterInput } from '../../../python-types';
import lessonOne from './01-text-that-will-not-fit-on-one-line';
import lessonTwo from './02-putting-values-into-text';
import lessonThree from './03-reaching-into-text';
import lessonFour from './04-asking-text-to-do-work';
import lessonFive from './05-text-is-never-changed';
import test from './test';

export const LESSONS = [lessonOne, lessonTwo, lessonThree, lessonFour, lessonFive];

const chapter: PythonChapterInput = {
  slug: 'text',
  title: 'Text',
  summary: 'Build, slice and reshape any piece of text.',
  goal: 'Build a piece of text, take any part of it, and reshape it into what you needed.',
  intro:
    'Text has been one solid thing until now: you made it, printed it, and never looked inside. Most real work is about a part of it — an initial, a file extension, the year inside a reference. This chapter opens text up, and finishes on the fact that decides whether the rest of it makes sense: a piece of text can never be changed, only rebuilt.',
  lessons: LESSONS,
  test,
};

export default chapter;
