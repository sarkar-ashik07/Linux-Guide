/**
 * Course — SQL from Zero.
 *
 * For someone who has never written a query. By the end they can answer a real
 * business question in SQL and defend the answer.
 *
 * It sits on its own **track**, so it requires nothing. SQL does not build on
 * Linux and a learner who wants only this one should not have to finish ten
 * chapters of shell first.
 *
 * Its `environment` is `sql`, which is what tells the lesson runner to dock a
 * database beside the page instead of a terminal, and what renames the steps
 * that talk about typing commands.
 *
 * The programme is planned in `docs/curriculum/sql-from-zero.md`. Adding a
 * chapter: create the folder, then add one import and one array entry below.
 */

import { defineSqlCourse } from '../../authoring';
import askingAQuestion from './chapter-01-asking-a-question';
import askingForLess from './chapter-02-asking-for-less';
import answeringWithANumber from './chapter-03-answering-with-a-number';
import joiningTables from './chapter-04-joining-tables';
import shapingValues from './chapter-05-shaping-values';

export default defineSqlCourse({
  slug: 'sql-from-zero',
  title: 'SQL from Zero',
  subtitle: 'Start from zero. Finish able to answer a real question with SQL and defend it.',
  level: 'beginner',
  track: 'sql',
  environment: 'sql',
  description:
    'This course is for people who have never written a query. You will learn how a database is arranged, how to ask it for exactly the rows you want, and how to turn a vague question into an answer you can stand behind. Nothing is assumed. It runs on SQLite, and the lessons say where SQLite differs from PostgreSQL and MySQL, so what you learn travels.',
  chapters: [askingAQuestion, askingForLess, answeringWithANumber, joiningTables, shapingValues],
});
