/**
 * Chapter 5 — Getting help yourself.
 *
 * The last chapter before `rm`. A learner must be able to look up what a flag
 * does before meeting the one command that cannot be undone, which is why this
 * sits here and not later.
 *
 * It also only works now: they have a `practice` directory from Chapter 4, so
 * there is somewhere safe to try whatever a manual tells them.
 *
 * The chapter ends on error messages rather than on a lookup tool, because
 * "I looked it up and I am still stuck" is where beginners actually give up.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below. Lesson numbers come from this array's order.
 */

import { defineChapter } from '../../../authoring';
import theQuickAnswer from './01-the-quick-answer';
import theManual from './02-the-manual';
import readingASynopsis from './03-reading-a-synopsis';
import findingACommand from './04-finding-a-command';
import whenTheManualDoesNotHelp from './05-when-the-manual-does-not-help';
import test from './test';

export default defineChapter({
  slug: 'getting-help',
  title: 'Getting help yourself',
  goal: 'Answer your own questions about any command, without leaving the terminal.',
  intro:
    'You know around twenty-five commands and there are thousands more. This chapter is about never needing to be taught one again: asking a command to describe itself, reading its manual, understanding the usage line, searching for a command by what you want it to do, and reading an error message as evidence rather than as a rebuke.',
  lessons: [theQuickAnswer, theManual, readingASynopsis, findingACommand, whenTheManualDoesNotHelp],
  test,
});
