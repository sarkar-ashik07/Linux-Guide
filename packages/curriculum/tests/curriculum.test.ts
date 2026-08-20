/**
 * Content quality gates.
 *
 * These are not unit tests of application logic — they are gates on
 * hand-authored teaching material. A drill whose own answer would be marked
 * wrong, a lab that cannot be finished, or a test question copied from the
 * lesson it examines are all production incidents. Catching them needs a test
 * run, not a human clicking through fifty lessons.
 */

import { createLabShell, listCommands, stripAnsi } from '@linuxguide/vsh';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { INTERRUPT_LINE } from '../src/checks';
import { COURSE_INPUTS } from '../src/courses';
import { drillAccepts, normalizeAnswer, stepsFor } from '../src/index';
import { buildOutline } from '../src/navigation';
import { PYTHON_LESSONS } from '../src/courses/python-from-zero';
import { ALL_CHAPTERS, ALL_LESSONS, ALL_MILESTONES, COURSES, getCourse } from '../src/registry';
import { bannedWordsIn, courseSchema, longSentences } from '../src/schema';
import type { Lab, Lesson, ProseBlock } from '../src/types';

const COURSES_DIR = join(__dirname, '..', 'src', 'courses');

// ---------------------------------------------------------------------------

describe('courses', () => {
  it.each(COURSE_INPUTS)('$slug matches the schema', (course) => {
    const result = courseSchema.safeParse(course);
    if (!result.success) {
      throw new Error(
        `${course.slug} failed validation:\n${result.error.issues
          .map((issue) => `  ${issue.path.join('.')}: ${issue.message}`)
          .join('\n')}`,
      );
    }
  });

  it('gives every course a unique slug', () => {
    const slugs = COURSES.map((course) => course.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  /*
   * A course requires the previous course **on its own track**, and nothing
   * else. The first course of a track requires nothing — that is the whole
   * point of a track, and it is what lets SQL be taught to somebody who has
   * never opened a terminal.
   */
  it('requires the previous course on its own track, and only that one', () => {
    const previousOnTrack = new Map<string | undefined, string>();

    for (const course of COURSES) {
      expect(course.requires, `${course.slug} requires the wrong course`).toBe(
        previousOnTrack.get(course.track),
      );
      previousOnTrack.set(course.track, course.slug);
    }
  });

  it('numbers courses from one within each track, and chapters and lessons from one', () => {
    const countOnTrack = new Map<string | undefined, number>();

    COURSES.forEach((course) => {
      const position = (countOnTrack.get(course.track) ?? 0) + 1;
      countOnTrack.set(course.track, position);

      expect(course.number, `${course.slug} is numbered wrongly for its track`).toBe(position);

      course.chapters.forEach((chapter, chapterIndex) => {
        expect(chapter.number).toBe(chapterIndex + 1);
        chapter.lessons.forEach((lesson, lessonIndex) => {
          expect(lesson.number).toBe(lessonIndex + 1);
        });
      });
    });
  });

  /*
   * A learner starting the SQL track has done no Linux. If this ever fails, the
   * second track is decorative: the course would be visible and shut, which is
   * the exact problem tracks were added to solve.
   */
  it('opens the first course of every track to a learner with no progress', () => {
    const nothingDone = {
      isLessonComplete: () => false,
      isLessonStarted: () => false,
      isTestPassed: () => false,
    };

    const firstOnEachTrack = new Map<string | undefined, (typeof COURSES)[number]>();
    for (const course of COURSES) {
      if (!firstOnEachTrack.has(course.track)) firstOnEachTrack.set(course.track, course);
    }

    for (const node of buildOutline(COURSES, nothingDone)) {
      if (firstOnEachTrack.get(node.course.track)?.slug !== node.course.slug) continue;
      expect(node.status, `${node.course.slug} starts locked`).not.toBe('locked');
    }
  });
});

describe('identity', () => {
  it('gives every lesson a unique path', () => {
    // Paths are URLs *and* progress keys; a collision would silently shadow a
    // lesson and merge two learners' progress records into one.
    const paths = ALL_LESSONS.map((lesson) => lesson.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('builds each path from its parents', () => {
    for (const lesson of ALL_LESSONS) {
      expect(lesson.path).toBe(`${lesson.courseSlug}/${lesson.chapterSlug}/${lesson.slug}`);
    }
  });

  it('gives every chapter a unique path and a test path under it', () => {
    const paths = ALL_CHAPTERS.map((chapter) => chapter.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const chapter of ALL_CHAPTERS) {
      expect(chapter.test.path).toBe(`${chapter.path}/test`);
    }
  });
});

describe('registration', () => {
  /**
   * Guards the one manual step the model still has.
   *
   * Courses are imported explicitly so the bundle stays statically analysable.
   * The risk is a lesson file that exists on disk but was never added to its
   * chapter's array — it would simply never appear, with nothing to notice.
   */
  it('registers every lesson file that exists on disk', () => {
    /*
     * Python is read from its own course index rather than from the registry.
     * The course is still being written and has not joined `COURSE_INPUTS` — a
     * course joins when it has a chapter a learner could finish, test included.
     * Its lessons are still registered in a chapter array, so the guarantee
     * this test exists for holds for all three courses.
     */
    const registered = new Set([
      ...ALL_LESSONS.map((lesson) => lesson.slug),
      ...PYTHON_LESSONS.map((lesson) => lesson.slug),
    ]);
    const missing: string[] = [];

    for (const courseDir of readdirSync(COURSES_DIR, { withFileTypes: true })) {
      if (!courseDir.isDirectory()) continue;
      const coursePath = join(COURSES_DIR, courseDir.name);

      for (const chapterDir of readdirSync(coursePath, { withFileTypes: true })) {
        if (!chapterDir.isDirectory()) continue;
        const chapterPath = join(coursePath, chapterDir.name);

        for (const file of readdirSync(chapterPath)) {
          // Lesson files are numbered; index.ts and test.ts are not lessons.
          if (!/^\d+-.+\.ts$/.test(file)) continue;
          const slug = file.replace(/^\d+-/, '').replace(/\.ts$/, '');
          if (!registered.has(slug)) missing.push(`${chapterDir.name}/${file}`);
        }
      }
    }

    expect(missing, 'lesson files not added to their chapter').toEqual([]);
  });

  it('names each lesson file after the slug inside it', () => {
    // Keeps the folder readable in the order lessons are taught.
    for (const chapter of ALL_CHAPTERS) {
      const dir = join(COURSES_DIR, chapter.courseSlug);
      const chapterDir = readdirSync(dir).find((name) => name.endsWith(chapter.slug));
      expect(chapterDir, `no folder for chapter ${chapter.slug}`).toBeDefined();

      const files = readdirSync(join(dir, chapterDir!)).filter((name) => /^\d+-/.test(name));
      const slugsInOrder = files
        .sort()
        .map((name) => name.replace(/^\d+-/, '').replace(/\.ts$/, ''));
      expect(slugsInOrder).toEqual(chapter.lessons.map((lesson) => lesson.slug));
    }
  });
});

describe('lesson shape', () => {
  it('has at least one lesson', () => {
    expect(ALL_LESSONS.length).toBeGreaterThan(0);
  });

  it.each(ALL_LESSONS)('$path always ends on a recap', (lesson) => {
    const steps = stepsFor(lesson);
    expect(steps[0]).toBe('learn');
    expect(steps.at(-1)).toBe('recap');
  });

  it.each(ALL_LESSONS)('$path sends the learner to their real machine', (lesson) => {
    // The sandbox is a rehearsal. Every lesson must end on the real thing.
    expect(lesson.recap.homework.length).toBeGreaterThan(40);
  });

  it.each(ALL_LESSONS)('$path derives usable search metadata', (lesson) => {
    expect(lesson.seo.description.length).toBeGreaterThanOrEqual(50);
    expect(lesson.seo.description.length).toBeLessThanOrEqual(160);
    expect(lesson.seo.keywords.length).toBeGreaterThanOrEqual(3);
    expect(new Set(lesson.seo.keywords).size).toBe(lesson.seo.keywords.length);
  });
});

// ---------------------------------------------------------------------------
// Plain language
// ---------------------------------------------------------------------------

/** Every human-readable string in a lesson, with a label saying where it came from. */
function proseOf(lesson: Lesson): { where: string; text: string }[] {
  const fromBlock = (block: ProseBlock, index: number): { where: string; text: string }[] => {
    const where = `read[${index}]`;
    switch (block.type) {
      case 'paragraph':
      case 'heading':
      case 'note':
      case 'warning':
        return [{ where, text: block.text }];
      case 'list':
        return block.items.map((item) => ({ where, text: item }));
      case 'table':
        return block.rows.flat().map((cell) => ({ where, text: cell }));
      case 'terminal':
        // Terminal transcripts are output, not prose. Not held to sentence length.
        return [];
    }
  };

  return [
    { where: 'summary', text: lesson.summary },
    ...lesson.objectives.map((text) => ({ where: 'objectives', text })),
    ...lesson.read.flatMap(fromBlock),
    ...lesson.drills.flatMap((drill) => [
      { where: `drills.${drill.id}.prompt`, text: drill.prompt },
      { where: `drills.${drill.id}.explain`, text: drill.explain },
    ]),
    ...lesson.quiz.flatMap((question) => [
      { where: `quiz.${question.id}.question`, text: question.question },
      { where: `quiz.${question.id}.explain`, text: question.explain },
    ]),
    ...lesson.recap.points.map((text) => ({ where: 'recap.points', text })),
    { where: 'recap.homework', text: lesson.recap.homework },
  ];
}

describe('plain language', () => {
  it.each(ALL_LESSONS)('$path keeps every sentence short', (lesson) => {
    const offenders = proseOf(lesson).flatMap(({ where, text }) =>
      longSentences(text).map((sentence) => `  ${where}: "${sentence}"`),
    );
    expect(offenders.join('\n'), 'sentences over the word limit').toBe('');
  });

  it.each(ALL_LESSONS)('$path avoids words that assume prior knowledge', (lesson) => {
    // "Obviously" and "simply" tell a stuck learner the fault is theirs.
    const offenders = proseOf(lesson).flatMap(({ where, text }) =>
      bannedWordsIn(text).map((word) => `  ${where}: "${word}"`),
    );
    expect(offenders.join('\n')).toBe('');
  });
});

// ---------------------------------------------------------------------------
// Drills
// ---------------------------------------------------------------------------

const drills = ALL_LESSONS.flatMap((lesson) =>
  lesson.drills.map((drill) => ({ drill, name: `${lesson.path}#${drill.id}` })),
);

describe('drills', () => {
  it.each(drills)('$name accepts its own model answer', ({ drill }) => {
    // The single most important content test: a drill whose stated answer is
    // marked wrong makes the lesson impossible to finish.
    expect(drillAccepts(drill, drill.answer)).toBe(true);
  });

  it.each(drills)('$name rejects the inputs it says it should', ({ drill }) => {
    for (const wrong of drill.reject) {
      expect(drillAccepts(drill, wrong), `should have rejected "${wrong}"`).toBe(false);
    }
  });

  it.each(drills)('$name rejects empty input', ({ drill }) => {
    expect(drillAccepts(drill, '')).toBe(false);
    expect(drillAccepts(drill, '   ')).toBe(false);
  });

  it.each(drills)('$name is anchored so it cannot match a substring', ({ drill }) => {
    // Unanchored, an `ls -a` drill would accept "rm -rf / ; ls -a".
    for (const pattern of drill.accept) {
      expect(pattern.startsWith('^'), `"${pattern}" is missing a start anchor`).toBe(true);
      expect(pattern.endsWith('$'), `"${pattern}" is missing an end anchor`).toBe(true);
      expect(() => new RegExp(pattern)).not.toThrow();
    }
  });

  it('normalises whitespace when matching', () => {
    expect(drillAccepts({ accept: ['^ls -a$'] }, '  ls    -a  ')).toBe(true);
    expect(normalizeAnswer('  ls    -a  ')).toBe('ls -a');
  });
});

// ---------------------------------------------------------------------------
// Labs
// ---------------------------------------------------------------------------

/**
 * Every lab in the programme, lesson and chapter-test alike.
 *
 * A test lab that cannot be completed locks a learner out of the next chapter
 * permanently, so it is held to exactly the same standard as a lesson lab.
 */
const labs: { path: string; lab: Lab }[] = [
  ...ALL_LESSONS.filter((lesson): lesson is Lesson & { lab: Lab } => lesson.lab !== undefined).map(
    (lesson) => ({ path: lesson.path, lab: lesson.lab }),
  ),
  ...ALL_CHAPTERS.map((chapter) => ({ path: chapter.test.path, lab: chapter.test.lab })),
  ...ALL_MILESTONES.map((milestone) => ({ path: milestone.path, lab: milestone.lab })),
];

/**
 * The labs that run in a shell.
 *
 * The three gates below execute a solution and hand the result to the
 * objectives, so they are specific to the medium — a SQL solution run through
 * `createLabShell()` returns "command not found" for every line. The database
 * equivalents live in `sql-content.test.ts` and are held to the same standard.
 */
/** Whether a content path belongs to a course that docks a database. */
function isSqlPath(path: string): boolean {
  return getCourse(path.split('/')[0] ?? '')?.environment === 'sql';
}

const shellLabs = labs.filter(({ path }) => !isSqlPath(path));

/**
 * Runs one line of a lab solution the way the terminal would.
 *
 * `^C` is not a command — it is what the terminal reports when the learner
 * presses `Ctrl-C` to stop something. A solution may contain it, and it must be
 * handed to the objectives rather than executed.
 */
function runSolutionLine(shell: ReturnType<typeof createLabShell>, line: string) {
  if (line.trim() === INTERRUPT_LINE) {
    return { line: INTERRUPT_LINE, shell, output: '', errorOutput: '' };
  }
  const result = shell.execute(line);
  return {
    line: line.trim(),
    shell,
    output: stripAnsi(result.stdout),
    errorOutput: stripAnsi(result.stderr),
  };
}

describe('labs', () => {
  it.each(shellLabs)('$path is completable by running its own solution', ({ lab }) => {
    const shell = createLabShell();
    if (lab.cwd) shell.execute(`cd ${lab.cwd}`);

    const satisfied = new Set<string>();
    for (const line of lab.solution) {
      const context = runSolutionLine(shell, line);
      for (const objective of lab.objectives) {
        if (satisfied.has(objective.id)) continue;
        if (objective.check(context)) satisfied.add(objective.id);
      }
    }

    const unmet = lab.objectives
      .filter((objective) => !satisfied.has(objective.id))
      .map((objective) => objective.id);
    expect(unmet, 'solution left objectives unmet').toEqual([]);
  });

  it.each(shellLabs)('$path has a solution where every command succeeds', ({ lab }) => {
    // A solution that errors would teach the wrong thing. A lesson *about*
    // error messages is the one exception, and it has to declare itself.
    if (lab.solutionMayFail) return;

    const shell = createLabShell();
    if (lab.cwd) shell.execute(`cd ${lab.cwd}`);

    for (const line of lab.solution) {
      if (line.trim() === INTERRUPT_LINE) continue;
      const result = shell.execute(line);
      expect(stripAnsi(result.stderr), `"${line}" wrote to stderr`).toBe('');
    }
  });

  it.each(shellLabs)('$path has objectives that are not already met at the start', ({ lab }) => {
    // An objective satisfied by an untouched sandbox teaches nothing.
    const shell = createLabShell();
    const alreadyMet = lab.objectives.filter((objective) =>
      objective.check({ line: '', shell, output: '', errorOutput: '' }),
    );
    expect(alreadyMet.map((objective) => objective.id)).toEqual([]);
  });

  it.each(labs)('$path has unique objective ids', ({ lab }) => {
    const ids = lab.objectives.map((objective) => objective.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

// ---------------------------------------------------------------------------
// Teaching order
// ---------------------------------------------------------------------------

/** Every command name a line would actually run. */
function commandNamesIn(line: string): string[] {
  if (line.trim() === INTERRUPT_LINE) return [];

  /*
   * `sort --help` is a question *about* `sort`, not a use of it.
   *
   * Chapter 5 teaches looking things up, and every worthwhile exercise in it
   * points at a command the course has never taught — that is the whole skill.
   * Counting those as "required before taught" would make the gate forbid the
   * one lesson it should be proudest of.
   */
  if (/^\S+\s+--help$/.test(line.trim())) return [];

  return line
    .split(/\|\||&&|[|;]/)
    .map((segment) => segment.trim().split(/\s+/)[0] ?? '')
    .filter((name) => name.length > 0 && !/^[<>]/.test(name));
}

/** The command a reference entry is about: `cat <file>` is about `cat`. */
function introducedName(command: string): string {
  return command.trim().split(/\s+/)[0] ?? '';
}

describe('teaching order', () => {
  /*
   * `cat` shipped used-but-never-taught: it was a drill answer through four
   * lessons of Chapter 3 while the roadmap put its introduction in Chapter 4.
   * Reviewing for that by eye does not scale past a few chapters.
   *
   * Only real commands are checked. An invented name like `pdw` or `banana` is
   * a deliberate mistake a lesson wants the learner to meet, and no lesson
   * could ever "introduce" it.
   */
  it('never requires a command before a lesson has introduced it', () => {
    const real = new Set(listCommands());
    const taught = new Set<string>();
    const offences: string[] = [];

    const requires = (where: string, line: string) => {
      for (const name of commandNamesIn(line)) {
        if (!real.has(name) || taught.has(name)) continue;
        offences.push(`  ${where}: "${name}" is required before any lesson introduces it`);
      }
    };

    for (const course of COURSES) {
      for (const chapter of course.chapters) {
        for (const lesson of chapter.lessons) {
          // The commands step comes before the drill step, so a lesson may
          // drill what it has just introduced.
          for (const reference of lesson.commands) taught.add(introducedName(reference.command));

          for (const drill of lesson.drills) requires(`${lesson.path}#${drill.id}`, drill.answer);
          for (const line of lesson.lab?.solution ?? []) requires(`${lesson.path} lab`, line);
        }

        for (const item of chapter.test.items) {
          if (item.kind === 'command') requires(`${chapter.test.path}#${item.id}`, item.answer);
        }
        for (const line of chapter.test.lab.solution) requires(`${chapter.test.path} lab`, line);

        const milestone = chapter.milestone;
        if (!milestone) continue;
        for (const item of milestone.items) {
          if (item.kind === 'command') requires(`${milestone.path}#${item.id}`, item.answer);
        }
        for (const line of milestone.lab.solution) requires(`${milestone.path} lab`, line);
      }
    }

    expect(offences.join('\n'), 'commands required before they are taught').toBe('');
  });
});

// ---------------------------------------------------------------------------
// Chapter tests
// ---------------------------------------------------------------------------

describe('chapter tests', () => {
  it.each(ALL_CHAPTERS)('$path has a completable test', (chapter) => {
    for (const item of chapter.test.items) {
      if (item.kind === 'command') {
        expect(drillAccepts(item, item.answer), `${item.id} rejects its own answer`).toBe(true);
        for (const wrong of item.reject) {
          expect(drillAccepts(item, wrong), `${item.id} should reject "${wrong}"`).toBe(false);
        }
      } else {
        expect(item.answer, `${item.id} answer out of range`).toBeLessThan(item.options.length);
      }
    }
  });

  it.each(ALL_CHAPTERS)('$path tests every lesson in the chapter', (chapter) => {
    // A chapter test that ignores half the chapter is not a gate.
    expect(chapter.test.items.length).toBeGreaterThanOrEqual(chapter.lessons.length);
  });

  it.each(ALL_CHAPTERS)(
    '$path does not put every correct answer in the same position',
    (chapter) => {
      /*
       * Authors write the right answer first and invent the wrong ones after, so
       * without a check every answer ends up being "a" — and a test that can be
       * passed by clicking the first option every time is not a test.
       *
       * The runner also shuffles options at render time, so this is the second of
       * two independent defences. It is kept because the lesson quizzes are *not*
       * shuffled, and because content that only works due to a UI trick is
       * content waiting to break.
       */
      const answers = [
        ...chapter.lessons.flatMap((lesson) => lesson.quiz.map((question) => question.answer)),
        ...chapter.test.items.flatMap((item) => (item.kind === 'quiz' ? [item.answer] : [])),
      ];

      const counts = new Map<number, number>();
      for (const answer of answers) counts.set(answer, (counts.get(answer) ?? 0) + 1);
      const commonest = Math.max(...counts.values());

      expect(
        commonest / answers.length,
        `${commonest} of ${answers.length} correct answers sit in the same position`,
      ).toBeLessThanOrEqual(0.5);
    },
  );

  it.each(ALL_CHAPTERS)('$path keeps its own questions in plain language', (chapter) => {
    // The lesson gate never walked test prose, so a twelve-question test was
    // the one place in the programme a forty-word sentence could survive.
    const offenders = chapter.test.items.flatMap((item) => {
      const text = item.kind === 'command' ? item.prompt : item.question;
      return [...longSentences(text), ...longSentences(item.explain)].map(
        (sentence) => `  ${item.id}: "${sentence}"`,
      );
    });
    expect(offenders.join('\n'), 'sentences over the word limit').toBe('');
  });

  it.each(ALL_CHAPTERS)('$path asks fresh questions, not copies of the lessons', (chapter) => {
    /*
     * The whole point of the test. Reusing a lesson's drill or quiz question
     * measures whether the learner remembers this app, not whether they know
     * Linux — and with a 100% pass mark, a recycled question is a free pass.
     */
    const seen = new Set(
      chapter.lessons.flatMap((lesson) => [
        ...lesson.drills.map((drill) => drill.prompt),
        ...lesson.quiz.map((question) => question.question),
      ]),
    );

    const copied = chapter.test.items
      .map((item) => (item.kind === 'command' ? item.prompt : item.question))
      .filter((text) => seen.has(text));

    expect(copied, 'test items copied verbatim from a lesson').toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Milestone exams
// ---------------------------------------------------------------------------

/** The question or prompt a learner reads, whichever kind of item it is. */
function askedText(item: { kind: string; prompt?: string; question?: string }): string {
  return item.kind === 'command' ? (item.prompt ?? '') : (item.question ?? '');
}

describe('milestone exams', () => {
  it.each(ALL_MILESTONES)('$path covers the chapters since the last milestone', (milestone) => {
    // Coverage is derived from position, so this is really asserting that
    // inserting a chapter widens the exam without anyone editing it.
    expect(milestone.covers.length).toBeGreaterThan(0);
    expect(milestone.covers.at(-1)).toBe(`${milestone.courseSlug}/${milestone.chapterSlug}`);
    for (const path of milestone.covers) {
      expect(ALL_CHAPTERS.some((chapter) => chapter.path === path)).toBe(true);
    }
  });

  it.each(ALL_MILESTONES)('$path is answerable', (milestone) => {
    for (const item of milestone.items) {
      if (item.kind === 'command') {
        expect(drillAccepts(item, item.answer), `${item.id} rejects its own answer`).toBe(true);
        for (const wrong of item.reject) {
          expect(drillAccepts(item, wrong), `${item.id} should reject "${wrong}"`).toBe(false);
        }
      } else {
        expect(item.answer, `${item.id} answer out of range`).toBeLessThan(item.options.length);
      }
    }
  });

  it.each(ALL_MILESTONES)('$path asks about every chapter it covers', (milestone) => {
    // Three chapters and twelve questions could still be twelve questions about
    // one chapter. Each covered chapter has to be worth revising.
    expect(milestone.items.length).toBeGreaterThanOrEqual(milestone.covers.length * 5);
  });

  it.each(ALL_MILESTONES)('$path repeats nothing from a chapter test or lesson', (milestone) => {
    /*
     * The whole reason a milestone exists. It examines chapters the learner has
     * already been tested on, so it is the exam most likely to be assembled
     * from questions they have already answered — and at a hundred per cent, a
     * repeated question is a free pass.
     */
    const covered = ALL_CHAPTERS.filter((chapter) => milestone.covers.includes(chapter.path));

    const seenText = new Set(
      covered.flatMap((chapter) => [
        ...chapter.test.items.map(askedText),
        ...chapter.lessons.flatMap((lesson) => [
          ...lesson.drills.map((drill) => drill.prompt),
          ...lesson.quiz.map((question) => question.question),
        ]),
      ]),
    );
    const seenIds = new Set(
      covered.flatMap((chapter) => chapter.test.items.map((item) => item.id)),
    );

    const repeatedText = milestone.items.map(askedText).filter((text) => seenText.has(text));
    const repeatedIds = milestone.items.map((item) => item.id).filter((id) => seenIds.has(id));

    expect(repeatedText, 'milestone items copied from a lesson or chapter test').toEqual([]);
    expect(repeatedIds, 'milestone item ids reused from a chapter test').toEqual([]);
  });

  it.each(ALL_MILESTONES)('$path spreads its correct answers around', (milestone) => {
    const answers = milestone.items.flatMap((item) => (item.kind === 'quiz' ? [item.answer] : []));
    const counts = new Map<number, number>();
    for (const answer of answers) counts.set(answer, (counts.get(answer) ?? 0) + 1);

    expect(Math.max(...counts.values()) / answers.length).toBeLessThanOrEqual(0.5);
  });

  it.each(ALL_MILESTONES)('$path keeps its own questions in plain language', (milestone) => {
    const offenders = [
      ...longSentences(milestone.intro).map((sentence) => `  intro: "${sentence}"`),
      ...milestone.items.flatMap((item) =>
        [...longSentences(askedText(item)), ...longSentences(item.explain)].map(
          (sentence) => `  ${item.id}: "${sentence}"`,
        ),
      ),
      ...milestone.lab.objectives.flatMap((objective) =>
        longSentences(objective.text).map((sentence) => `  ${objective.id}: "${sentence}"`),
      ),
    ];
    expect(offenders.join('\n'), 'sentences over the word limit').toBe('');
  });

  /*
   * Shell milestones only. `cwd` is the one field of a shell lab that means
   * nothing to a database, which `sqlLabSchema` rejects outright — so the same
   * rule has to be stated in the other currency there. The SQL equivalent of
   * arriving somewhere unfamiliar is a table no lab in the covered chapters
   * ever queried, and `sql-content.test.ts` enforces that.
   */
  it.each(ALL_MILESTONES.filter((milestone) => !isSqlPath(milestone.path)))(
    '$path starts its terminal stage somewhere unfamiliar',
    (milestone) => {
      // A milestone lab that opens at home is a chapter-test lab with more goals.
      // The exam is meant to feel like arriving on a machine you do not know.
      expect(milestone.lab.cwd, 'a milestone lab should set its own starting point').toBeDefined();
      expect(milestone.lab.cwd).not.toBe('/home/ash');
    },
  );
});

// ---------------------------------------------------------------------------
// Exam labs run in order
// ---------------------------------------------------------------------------

/** Every graded exam's lab: chapter tests and milestones alike. */
// Shell exams only; the database equivalent is in `sql-content.test.ts`.
const examLabs: { path: string; lab: Lab }[] = [
  ...ALL_CHAPTERS.map((chapter) => ({ path: chapter.test.path, lab: chapter.test.lab })),
  ...ALL_MILESTONES.map((milestone) => ({ path: milestone.path, lab: milestone.lab })),
].filter(({ path }) => !isSqlPath(path));

describe('exam labs', () => {
  /*
   * An exam's terminal stage shows one goal at a time and checks only that one.
   * Anything else let a mistyped command tick off a goal further down the list,
   * which the learner then never got asked to do.
   *
   * The cost is that the goals must be reachable *in the order they are
   * written*. A solution that happens to satisfy goal three before goal one
   * passes the general lab gate and strands a learner following the same route.
   */
  it.each(examLabs)('$path can be worked through one goal at a time', ({ lab }) => {
    const shell = createLabShell();
    if (lab.cwd) shell.execute(`cd ${lab.cwd}`);

    let index = 0;
    for (const line of lab.solution) {
      const objective = lab.objectives[index];
      if (!objective) break;

      const context = runSolutionLine(shell, line);
      if (objective.check(context)) index += 1;
    }

    const stuckAt = lab.objectives[index];
    expect(
      stuckAt ? `stuck on goal ${(index + 1).toString()}: ${stuckAt.text}` : 'all goals reached',
    ).toBe('all goals reached');
  });
});
