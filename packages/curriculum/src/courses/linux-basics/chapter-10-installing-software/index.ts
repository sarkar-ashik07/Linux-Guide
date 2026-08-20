/**
 * Chapter 10 — Installing software.
 *
 * This chapter and Chapter 11 were swapped. "What's running" was written here
 * first, but processes need the emulator to model time, while a package
 * manager needs nothing a filesystem does not already have. Installing was
 * therefore buildable honestly and processes were not, and nothing
 * pedagogical requires them in the other order.
 *
 * The chapter is built on one round trip: a command that does not work, then
 * does, then does not again. Lesson 3 is where that happens, and lesson 4 is
 * the one that matters most — it takes installing apart with `which`, `ls`,
 * `grep` and `cat`, so a learner never has to take the package manager's word
 * for anything. Everything it claims can be checked with Chapter 1 tools.
 *
 * It is also the only place the course admits distributions differ. The rule
 * elsewhere is that no distribution is "the one we use"; here `apt`, `dnf` and
 * `pacman` are shown side by side in lesson 1 and the pattern is named rather
 * than the tool.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below. Lesson numbers come from this array's order.
 */

import { defineChapter } from '../../../authoring';
import howSoftwareArrives from './01-how-software-arrives';
import findingAPackage from './02-finding-a-package';
import installingAndRemoving from './03-installing-and-removing';
import whereTheFilesWent from './04-where-the-files-went';
import keepingAMachineCurrent from './05-keeping-a-machine-current';
import test from './test';

export default defineChapter({
  slug: 'installing-software',
  title: 'Installing software',
  goal: 'Add and remove programs, and know exactly what arrived and where it went.',
  intro:
    'Every command you have used so far was already here. This chapter is about adding new ones. You will meet the message a missing command gives you, search for software before installing it, watch a command that does not work start working, and then take it apart — finding every file that arrived using tools you have had since Chapter 1. It ends on updates, which are the cheapest security any machine gets.',
  lessons: [
    howSoftwareArrives,
    findingAPackage,
    installingAndRemoving,
    whereTheFilesWent,
    keepingAMachineCurrent,
  ],
  test,
});
