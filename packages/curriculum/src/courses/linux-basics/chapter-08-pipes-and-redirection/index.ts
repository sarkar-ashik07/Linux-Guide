/**
 * Chapter 8 — Pipes and redirection.
 *
 * The chapter the whole course points at. Everything before it taught commands
 * one at a time; this is where they start being joined, and where "using
 * Linux" turns into "operating Linux".
 *
 * Lesson 1 opens on a mystery the learner already has rather than on a tool.
 * Chapter 4 taught `>` and could not explain why an error survives it; Chapter
 * 7 showed `find /root` printing a result and a refusal together. Both are the
 * same unexplained fact, and naming it — two streams — costs one lesson and
 * pays for the rest of the chapter.
 *
 * `cut` comes before `sort | uniq -c`, which is the reverse of the obvious
 * order. Counting is only interesting once there is a column of repeated
 * values, and producing that column is what `cut` does. Taught the other way
 * round, the counting idiom has nothing worth counting.
 *
 * Lesson 5 is the payoff and lesson 6 is the safety net, matching the shape of
 * Chapters 5, 6 and 7 — each ends on the failure case rather than on a tool.
 *
 * Adding a lesson: create the file, then add one import and one array entry
 * below. Lesson numbers come from this array's order.
 */

import { defineChapter } from '../../../authoring';
import whereOutputGoes from './01-where-output-goes';
import thePipe from './02-the-pipe';
import pickingOutAColumn from './03-picking-out-a-column';
import countingWhatYouFind from './04-counting-what-you-find';
import buildingAPipeline from './05-building-a-pipeline';
import whenAPipelineGoesWrong from './06-when-a-pipeline-goes-wrong';
import test from './test';

export default defineChapter({
  slug: 'pipes-and-redirection',
  title: 'Pipes and redirection',
  goal: 'Join commands together to answer questions nothing on the machine was written to answer.',
  intro:
    'Everything so far has been one command at a time. This chapter joins them. You will learn where a command’s output actually goes and why an error can escape a redirection, then how to send one command’s output straight into another. From there you will pull a single column out of a file, turn it into a ranked tally, and build a real investigation one stage at a time. It ends where the others do: on what to do when the answer comes back empty.',
  lessons: [
    whereOutputGoes,
    thePipe,
    pickingOutAColumn,
    countingWhatYouFind,
    buildingAPipeline,
    whenAPipelineGoesWrong,
  ],
  test,
});
