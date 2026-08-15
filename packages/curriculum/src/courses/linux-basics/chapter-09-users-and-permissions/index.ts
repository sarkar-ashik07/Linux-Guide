/**
 * Chapter 9 — Users and permissions.
 *
 * The chapter that pays three debts at once. Chapter 3 taught who is on the
 * machine, Chapter 4 taught reading `rwx`, and Chapter 6 taught that a script
 * without `x` refuses to run — none of them could change anything. This one
 * is entirely about changing what those chapters taught the learner to read,
 * which is why it needs no new vocabulary and can spend its time on judgement.
 *
 * Lesson 1 fixes `deploy.sh`, which has been sitting unexecutable in the
 * fixture since Chapter 3 for exactly this moment. The emulator was corrected
 * so that running it works: `./x` used to report "command not found", blaming
 * the name rather than the mode.
 *
 * Lesson 3 is about discipline rather than a command. `sudo` is three
 * keystrokes and beginners learn to type it reflexively at any refusal, so the
 * one-command-only behaviour is demonstrated rather than asserted.
 *
 * The chapter ends on diagnosis, as Chapters 5 to 8 do. "Permission denied"
 * has appeared since Chapter 3 with one more piece of the answer each time;
 * here they are gathered into four questions asked in a fixed order.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below. Lesson numbers come from this array's order.
 */

import { defineChapter } from '../../../authoring';
import changingPermissions from './01-changing-permissions';
import changingOwners from './02-changing-owners';
import becomingRoot from './03-becoming-root';
import theDefaultOnANewFile from './04-the-default-on-a-new-file';
import diagnosingARefusal from './05-diagnosing-a-refusal';
import milestone from './milestone';
import test from './test';

export default defineChapter({
  slug: 'users-and-permissions',
  title: 'Users and permissions',
  goal: 'Change who may do what, and work out exactly why anything was refused.',
  intro:
    'You have been able to read permissions since Chapter 4 and have been refused by them since Chapter 3. This chapter is where you change them. You will make the script that has been refusing to run since Chapter 4 finally run, hand a file to another account and take it back, borrow the administrator for exactly one command, and find out where the permissions on a brand new file come from. It ends by turning "Permission denied" into four questions with four answers.',
  lessons: [
    changingPermissions,
    changingOwners,
    becomingRoot,
    theDefaultOnANewFile,
    diagnosingARefusal,
  ],
  test,
  // Covers Chapters 7 to 9, derived from position, and gates Chapter 10.
  milestone,
});
