/**
 * Course 1 — Linux Basics.
 *
 * For someone who has never opened a terminal. By the end they can use a Linux
 * machine from the command line every day without looking things up.
 *
 * Chapter order is dependency-driven. You cannot read a file before you can
 * find it, so moving around comes before reading. "Getting help yourself" sits
 * in the middle on purpose: late enough that `man` pages make sense, early
 * enough that the learner stops needing this app to answer questions.
 *
 * Adding a chapter: create the folder, then add one import and one array entry
 * below. Nothing else in the system needs to change.
 */

import { defineCourse } from '../../authoring';
import gettingStarted from './chapter-01-getting-started';
import findingYourWay from './chapter-02-finding-your-way';
import whereThingsLive from './chapter-03-where-things-live';
import makingThings from './chapter-04-making-things';
import gettingHelp from './chapter-05-getting-help';
import copyingAndDeleting from './chapter-06-copying-and-deleting';
import searching from './chapter-07-searching';
import pipesAndRedirection from './chapter-08-pipes-and-redirection';
import usersAndPermissions from './chapter-09-users-and-permissions';
import installingSoftware from './chapter-10-installing-software';

export default defineCourse({
  slug: 'linux-basics',
  title: 'Linux Basics',
  subtitle: 'Start from zero. Finish able to use Linux from the command line every day.',
  level: 'beginner',
  description:
    'This course is for people who have never typed a command before. You will learn what Linux is, how to move around the system, how to read and change files, and how to answer your own questions. Nothing is assumed. Every word is explained the first time it is used. Nothing here is tied to one distribution, so it works the same on Ubuntu, Debian, Fedora or Arch.',
  chapters: [
    gettingStarted,
    findingYourWay,
    whereThingsLive,
    makingThings,
    gettingHelp,
    copyingAndDeleting,
    searching,
    pipesAndRedirection,
    usersAndPermissions,
    installingSoftware,
  ],
});
