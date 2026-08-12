/**
 * Every course in the programme, in the order a learner takes them.
 *
 * Order is the only dependency the system has: each course requires the one
 * above it. Adding a course means one import and one array entry here.
 */

import type { CourseInput } from '../types';
import linuxBasics from './linux-basics/course';

export const COURSE_INPUTS: readonly CourseInput[] = [linuxBasics];
