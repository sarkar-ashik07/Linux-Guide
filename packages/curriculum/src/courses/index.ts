/**
 * Every course in the programme, in the order a learner meets them.
 *
 * A course requires the one before it **on its own track**. Courses sharing a
 * track form a line; a course on a new track starts from zero and waits for
 * nothing. That is what lets SQL be taught to someone who has never opened a
 * terminal.
 *
 * Adding a course means one import and one array entry here.
 */

import type { CourseInput } from '../types';
import linuxBasics from './linux-basics/course';
import sqlFromZero from './sql-from-zero/course';

/*
 * The array holds courses from more than one track, so its element type is the
 * shared shape rather than any single lab context. The cast is the one place
 * that widening happens, and it is safe because a course's `environment`
 * decides which console the runner mounts against its objectives.
 */
export const COURSE_INPUTS: readonly CourseInput[] = [
  linuxBasics,
  sqlFromZero as unknown as CourseInput,
];
