/**
 * Chapter 4 — Making things.
 *
 * Three chapters of looking end here. The learner can navigate and read, and
 * has never left a mark on the machine — so the making comes first, in lesson
 * one, and the reading tools arrive afterwards as tools for files they own.
 *
 * This is also the first chapter that can lose anything. `>` empties a file
 * without asking, and it is taught with that said out loud, on files the
 * learner made a minute earlier. `rmdir` is here rather than in Chapter 6
 * because it refuses anything that is not empty: they need a broom for their
 * own mess, and this one cannot break a window.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below. Lesson numbers come from this array's order.
 */

import { defineChapter } from '../../../authoring';
import makingADirectory from './01-making-a-directory';
import makingAFile from './02-making-a-file';
import namingThings from './03-naming-things';
import puttingTextInAFile from './04-putting-text-in-a-file';
import filesTooLongToRead from './05-files-too-long-to-read';
import readingALongListing from './06-reading-a-long-listing';
import test from './test';

export default defineChapter({
  slug: 'making-things',
  title: 'Making things',
  goal: 'Make files and directories of your own, and read everything a listing tells you about them.',
  intro:
    'So far you have looked at a machine somebody else set up. This chapter is where you start leaving things behind you: a directory that is yours, files with your words in them, and the tools for reading a file far too long to print. It ends by explaining the `ls -l` line you have been told to ignore since Chapter 1. One command here can destroy what it writes over, and the lesson says so plainly.',
  lessons: [
    makingADirectory,
    makingAFile,
    namingThings,
    puttingTextInAFile,
    filesTooLongToRead,
    readingALongListing,
  ],
  test,
});
