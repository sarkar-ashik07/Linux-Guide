/**
 * Chapter 6 — Copying and deleting.
 *
 * The first chapter that can destroy work, and the order of the lessons is the
 * argument for how it is taught. `cp` comes first, before either command that
 * can take something away, so that the learner already owns the only recovery
 * they will get. `rm` arrives third, once they can both duplicate a file and
 * move one out of the way.
 *
 * Wildcards come after `rm` rather than before it. A pattern is a multiplier,
 * and it is worth meeting once the learner knows what it would be multiplying.
 * The roadmap listed them earlier in the chapter; this order is deliberate.
 *
 * The chapter ends on habits rather than on a command, the way Chapter 5 ended
 * on error messages. There is no command that recovers a removed file, so the
 * last lesson is about the five seconds beforehand and is the more useful of
 * the two things it could have been.
 *
 * It also settles the permission question rather than leaving it to Chapter 9:
 * deleting is a write to the *directory*, and Chapter 4 already taught the
 * reading needed to see that in a listing.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below. Lesson numbers come from this array's order.
 */

import { defineChapter } from '../../../authoring';
import copyingAFile from './01-copying-a-file';
import movingAndRenaming from './02-moving-and-renaming';
import deletingForGood from './03-deleting-for-good';
import manyFilesAtOnce from './04-many-files-at-once';
import notLosingYourWork from './05-not-losing-your-work';
import milestone from './milestone';
import test from './test';

export default defineChapter({
  slug: 'copying-and-deleting',
  title: 'Copying and deleting',
  goal: 'Copy, move and delete files with the habits that stop you losing any of them.',
  intro:
    'Until now nothing you could type would take anything away. This chapter changes that, so it starts with the command that makes a spare copy and only then hands you the two that can destroy one. You will also learn to name a whole group of files at once, which makes every command in the chapter faster and more dangerous at the same time. The last lesson is about the five seconds before a mistake, because there is nothing useful to say about the five seconds after it.',
  lessons: [copyingAFile, movingAndRenaming, deletingForGood, manyFilesAtOnce, notLosingYourWork],
  test,
  // Covers Chapters 4 to 6, derived from position, and gates Chapter 7.
  milestone,
});
