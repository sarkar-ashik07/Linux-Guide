/**
 * Chapter 1 — Your first program.
 *
 * By the end: run code, read output, and read an error without panic.
 *
 * **Rewritten from four lessons to six.** The first draft covered the same
 * ground in about half the words and a third of the exercises, and it did it by
 * asserting conclusions rather than teaching them — "the quotes tell Python that
 * the bit inside is text" and then moving on. Section 5a of
 * `docs/curriculum/python/authoring.md` records what that failure looks like.
 *
 * Three structural changes came out of it:
 *
 * - Quotes got a lesson of their own (2). The mechanism — a bare word is a name
 *   Python goes looking for — explains most of this chapter's errors, and it was
 *   previously a single sentence.
 * - Errors moved from second to third, so a learner meets `NameError` in a
 *   lesson about names before meeting it in a lesson about tracebacks.
 * - Arithmetic split in two (5 and 6). `//` and `%` had shared twelve minutes
 *   with four other operators and had one exercise between them.
 *
 * The pacing is standard, heavy, heavy, light, standard, standard. Lesson 4 is
 * the deliberate breather after the two hardest lessons in the chapter.
 *
 * Adding a lesson is two steps: create the file, add one import here. The
 * lesson's number and path come from its position in this array.
 */

import type { PythonChapterInput } from '../../../python-types';
import makingTheComputerSpeak from './01-making-the-computer-speak';
import wordsAndNames from './02-words-and-names';
import whenPythonSaysNo from './03-when-python-says-no';
import notesToYourself from './04-notes-to-yourself';
import pythonAsACalculator from './05-python-as-a-calculator';
import sharingThingsOut from './06-sharing-things-out';
import test from './test';

export const LESSONS = [
  makingTheComputerSpeak,
  wordsAndNames,
  whenPythonSaysNo,
  notesToYourself,
  pythonAsACalculator,
  sharingThingsOut,
];

const chapter: PythonChapterInput = {
  slug: 'your-first-program',
  title: 'Your first program',
  summary: 'Run code, read output, and read an error without panic.',
  goal: 'Write and run a program, and read an error message without panic.',
  intro:
    'You have never written a line of code. That is what this chapter assumes. It gets you a working program in the first few minutes, then spends the rest of its time on the two things that decide whether beginners keep going: knowing why quotes matter, and being able to read an error instead of fearing it. Nothing here can break anything.',
  lessons: LESSONS,
  test,
};

export default chapter;
