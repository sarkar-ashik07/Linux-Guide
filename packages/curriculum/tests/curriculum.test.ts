/**
 * Content quality gates.
 *
 * These are not unit tests of application logic — they are gates on
 * hand-authored teaching material. A drill whose own answer would be marked
 * wrong, a lab that cannot be finished, or a test question copied from the
 * lesson it examines are all production incidents. Catching them needs a test
 * run, not a human clicking through fifty lessons.
 */

import { createLabShell, stripAnsi } from '@linuxguide/vsh';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COURSE_INPUTS } from '../src/courses';
import { drillAccepts, normalizeAnswer, stepsFor } from '../src/index';
import { ALL_CHAPTERS, ALL_LESSONS, COURSES } from '../src/registry';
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

  it('requires the previous course, and only the previous course', () => {
    COURSES.forEach((course, index) => {
      expect(course.requires).toBe(index === 0 ? undefined : COURSES[index - 1]?.slug);
    });
  });

  it('numbers courses, chapters and lessons from one', () => {
    COURSES.forEach((course, courseIndex) => {
      expect(course.number).toBe(courseIndex + 1);
      course.chapters.forEach((chapter, chapterIndex) => {
        expect(chapter.number).toBe(chapterIndex + 1);
        chapter.lessons.forEach((lesson, lessonIndex) => {
          expect(lesson.number).toBe(lessonIndex + 1);
        });
      });
    });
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
    const registered = new Set(ALL_LESSONS.map((lesson) => lesson.slug));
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

const labs = ALL_LESSONS.filter(
  (lesson): lesson is Lesson & { lab: Lab } => lesson.lab !== undefined,
);

describe('labs', () => {
  it.each(labs)('$path is completable by running its own solution', (lesson) => {
    const shell = createLabShell();
    if (lesson.lab.cwd) shell.execute(`cd ${lesson.lab.cwd}`);

    const satisfied = new Set<string>();
    for (const line of lesson.lab.solution) {
      const result = shell.execute(line);
      const context = {
        line: line.trim(),
        shell,
        output: stripAnsi(result.stdout),
        errorOutput: stripAnsi(result.stderr),
      };
      for (const objective of lesson.lab.objectives) {
        if (satisfied.has(objective.id)) continue;
        if (objective.check(context)) satisfied.add(objective.id);
      }
    }

    const unmet = lesson.lab.objectives
      .filter((objective) => !satisfied.has(objective.id))
      .map((objective) => objective.id);
    expect(unmet, 'solution left objectives unmet').toEqual([]);
  });

  it.each(labs)('$path has a solution where every command succeeds', (lesson) => {
    // A solution that errors would teach the wrong thing. A lesson *about*
    // error messages is the one exception, and it has to declare itself.
    if (lesson.lab.solutionMayFail) return;

    const shell = createLabShell();
    if (lesson.lab.cwd) shell.execute(`cd ${lesson.lab.cwd}`);

    for (const line of lesson.lab.solution) {
      const result = shell.execute(line);
      expect(stripAnsi(result.stderr), `"${line}" wrote to stderr`).toBe('');
    }
  });

  it.each(labs)('$path has objectives that are not already met at the start', (lesson) => {
    // An objective satisfied by an untouched sandbox teaches nothing.
    const shell = createLabShell();
    const alreadyMet = lesson.lab.objectives.filter((objective) =>
      objective.check({ line: '', shell, output: '', errorOutput: '' }),
    );
    expect(alreadyMet.map((objective) => objective.id)).toEqual([]);
  });

  it.each(labs)('$path has unique objective ids', (lesson) => {
    const ids = lesson.lab.objectives.map((objective) => objective.id);
    expect(new Set(ids).size).toBe(ids.length);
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
