/**
 * Chapter 1 — Getting started.
 *
 * The learner has never used a terminal. This chapter's only job is to remove
 * fear: show them what they are looking at, get them to type something that
 * works, and teach them how to escape when something goes wrong.
 *
 * No file is created, changed or deleted in this chapter. Nothing they type can
 * fail in a way that matters. That is deliberate — confidence first, power
 * later.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below. Lesson numbers come from this array's order, so inserting a lesson in
 * the middle renumbers the rest automatically.
 */

import { defineChapter } from '../../../authoring';
import whatIsLinux from './01-what-is-linux';
import openingTheTerminal from './02-opening-the-terminal';
import readingThePrompt from './03-reading-the-prompt';
import yourFirstCommands from './04-your-first-commands';
import whenYouGetStuck from './05-when-you-get-stuck';
import test from './test';

export default defineChapter({
  slug: 'getting-started',
  title: 'Getting started',
  goal: 'Open a terminal, type commands, and get yourself out of trouble.',
  intro:
    'You have never used a terminal before. That is fine. This chapter shows you what the terminal is, gets you typing your first commands, and teaches you how to stop anything that goes wrong. Nothing in this chapter can damage a computer.',
  lessons: [whatIsLinux, openingTheTerminal, readingThePrompt, yourFirstCommands, whenYouGetStuck],
  test,
});
