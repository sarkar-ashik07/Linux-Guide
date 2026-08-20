/**
 * Chapter 2 — Finding your way.
 *
 * The learner can type a command but has no model of where they are. This
 * chapter gives them one: a single tree, one way to look, one way to move, and
 * the two kinds of path.
 *
 * Nothing here creates, changes or deletes anything. Every command is read-only
 * or moves the learner, so the whole chapter is still safe to explore blindly —
 * that changes in Chapter 5.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below. Lesson numbers come from this array's order.
 */

import { defineChapter } from '../../../authoring';
import theFilesystemIsATree from './01-the-filesystem-is-a-tree';
import lookingAroundWithLs from './02-looking-around-with-ls';
import movingWithCd from './03-moving-with-cd';
import absoluteAndRelativePaths from './04-absolute-and-relative-paths';
import shortcutsThatSaveTyping from './05-shortcuts-that-save-typing';
import test from './test';

export default defineChapter({
  slug: 'finding-your-way',
  title: 'Finding your way',
  goal: 'Move anywhere in the system and always know where you are.',
  intro:
    'Linux keeps everything in one tree. Once you can read that tree and move around it, the rest of the course stops feeling like guesswork. Nothing in this chapter changes a single file, so you can explore freely.',
  lessons: [
    theFilesystemIsATree,
    lookingAroundWithLs,
    movingWithCd,
    absoluteAndRelativePaths,
    shortcutsThatSaveTyping,
  ],
  test,
});
