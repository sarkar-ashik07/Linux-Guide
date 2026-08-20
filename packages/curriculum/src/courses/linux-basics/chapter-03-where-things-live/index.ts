/**
 * Chapter 3 — Where things live.
 *
 * The learner can move around but has no idea what they are moving through.
 * This chapter gives the tree meaning: which directories matter, which they own,
 * which the machine writes to, and where the commands themselves come from.
 *
 * Still entirely read-only. Two lessons end on a refused command — `/root` and
 * `/etc/shadow` — because meeting "Permission denied" on purpose, in a safe
 * place, is what stops it being frightening in Chapter 9.
 *
 * Lesson 4 then explains the second of those refusals rather than leaving it
 * as a fact. `/etc/passwd` is already on screen in lesson 3 with its group
 * number labelled, and lesson 5 shows a log owned by `syslog:adm` — so users
 * and groups were nouns the learner had read twice and never been told. It
 * carries no `chmod` and no `sudo`: a user is a line in a file, a group is a
 * line in another, and Chapter 4 needs both before it reads a long listing.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below. Lesson numbers come from this array's order.
 */

import { defineChapter } from '../../../authoring';
import theTourOfSlash from './01-the-tour-of-slash';
import yourHomeDirectory from './02-your-home-directory';
import whereSettingsLive from './03-where-settings-live';
import whoElseIsHere from './04-who-else-is-here';
import whereTheSystemWrites from './05-where-the-system-writes';
import whereProgramsLive from './06-where-programs-live';
import milestone from './milestone';
import test from './test';

export default defineChapter({
  slug: 'where-things-live',
  title: 'Where things live',
  goal: 'Say what every part of the tree is for, and know where to look for anything.',
  intro:
    'You can move around the tree now. This chapter tells you what is in it: where your own files sit, where the machine keeps its settings, where it writes its logs, and where the commands you type actually live. Nothing here changes a file.',
  lessons: [
    theTourOfSlash,
    yourHomeDirectory,
    whereSettingsLive,
    whoElseIsHere,
    whereTheSystemWrites,
    whereProgramsLive,
  ],
  test,
  // Ends the first run of chapters. Chapter 4 stays shut until it is passed.
  milestone,
});
