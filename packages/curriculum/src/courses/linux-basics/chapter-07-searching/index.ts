/**
 * Chapter 7 — Searching.
 *
 * Chapter 6 ended with a table of what can and cannot be recovered, and the
 * row reading "moved a file somewhere odd — yes, it still exists, and Chapter
 * 7 finds it" is a debt this chapter pays. So lesson 1 opens on that situation
 * rather than on the command.
 *
 * Two commands, in the order a beginner needs them: `find` for where a file
 * is, `grep` for what a file says. Beginners reach for the wrong one of the
 * two for months, so every lesson repeats the distinction rather than assuming
 * it landed the first time.
 *
 * Lesson 2 is the reason this chapter follows Chapter 6 rather than preceding
 * it. "The shell expands a pattern before the command runs" was a curiosity
 * there; here it silently produces wrong answers, and quoting stops being a
 * habit and becomes a rule with a demonstration behind it.
 *
 * The chapter ends on the empty result, the way Chapter 5 ended on error
 * messages and Chapter 6 on habits. "I searched and found nothing" is where a
 * beginner stops looking for a file that is still there.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below. Lesson numbers come from this array's order.
 */

import { defineChapter } from '../../../authoring';
import findingAFile from './01-finding-a-file';
import searchingByPattern from './02-searching-by-pattern';
import narrowingASearch from './03-narrowing-a-search';
import findingALine from './04-finding-a-line';
import searchingEverything from './05-searching-everything';
import test from './test';

export default defineChapter({
  slug: 'searching',
  title: 'Searching',
  goal: 'Find any file on the machine, or any line inside one, without knowing where to look.',
  intro:
    'Last chapter you learned that a file moved to the wrong place is not lost, only misplaced. This chapter is how you get it back. You will search a whole tree for a file by name or by pattern, narrow a search until it answers a real question, and search inside files for a line rather than for the file itself. It ends on the case that stops people: a search that comes back empty, and the four things to check before believing it.',
  lessons: [findingAFile, searchingByPattern, narrowingASearch, findingALine, searchingEverything],
  test,
});
