/**
 * The gate on Python content.
 *
 * Everything here runs the lesson rather than reading it. That is the point:
 * a course whose examples were typed from memory teaches things a learner then
 * has to unlearn, and the Linux course shipped five fictional transcripts
 * before a test like this existed.
 *
 * What this proves for every lesson:
 *
 * - It satisfies the schema, including the block-list and weight rules.
 * - Every `example` prints exactly the output committed beside it.
 * - Every `fix` block's traceback is the real one its broken code produces.
 * - Every `trace` block's steps are the ones the tracer actually generates.
 * - Every drill and fix solution passes its own check.
 * - Every lab solution completes every objective.
 * - No hint ladder ends by giving the answer away.
 *
 * The last two are the rules CLAUDE.md already names for the other courses. The
 * first four are what the Python blocks add.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { createLabSession, initPython, type Session } from '@linuxguide/vpy';
import { PYTHON_CHAPTERS, PYTHON_LESSONS } from '../src/courses/python-from-zero';
import { pythonChapterSchema, pythonLessonSchema } from '../src/python-schema';
import type {
  PythonBlock,
  PythonChapterInput,
  PythonLessonInput,
  PythonObjectiveContext,
} from '../src/python-types';

beforeAll(async () => {
  await initPython();
}, 60_000);

/** Finished chapters only. Chapter-level rules need a test to check. */
const ALL_CHAPTERS: PythonChapterInput[] = PYTHON_CHAPTERS;

/**
 * Every lesson written, whether or not its chapter is finished.
 *
 * Deliberately not derived from `ALL_CHAPTERS`. A half-written chapter has no
 * test yet and so cannot join that list, and taking lessons from it would mean
 * a lesson escaped every gate in this file until the day its chapter shipped —
 * which is the point at which a stale output is most expensive to find.
 */
const ALL_LESSONS: { lesson: PythonLessonInput }[] = PYTHON_LESSONS.map((lesson) => ({ lesson }));

function blocksOf<K extends PythonBlock['kind']>(
  lesson: PythonLessonInput,
  kind: K,
): Extract<PythonBlock, { kind: K }>[] {
  return lesson.blocks.filter(
    (block): block is Extract<PythonBlock, { kind: K }> => block.kind === kind,
  );
}

/**
 * Runs code and shapes the result the way an objective expects it.
 *
 * A fresh session every time, so one drill cannot pass because an earlier one
 * left a name behind.
 */
async function contextFor(
  code: string,
  stdin: readonly string[] = [],
): Promise<PythonObjectiveContext> {
  const session: Session = createLabSession();
  try {
    const result = await session.run(code, stdin);
    return {
      code,
      stdout: result.stdout,
      stderr: result.stderr,
      error: result.error,
      globals: session.globals(),
      files: {
        read: (path) => session.files.read(path),
        exists: (path) => session.files.exists(path),
        list: (path) => session.files.list(path),
      },
    };
  } finally {
    session.close();
  }
}

describe('every lesson satisfies the schema', () => {
  it.each(ALL_LESSONS)('$lesson.slug', ({ lesson }) => {
    const parsed = pythonLessonSchema.safeParse(lesson);
    if (!parsed.success) {
      throw new Error(
        `${lesson.slug} does not satisfy the lesson schema:\n` +
          parsed.error.issues.map((issue) => `  - ${issue.message}`).join('\n'),
      );
    }
  });
});

describe('every example prints what it says it prints', () => {
  it.each(ALL_LESSONS)('$lesson.slug', async ({ lesson }) => {
    for (const example of blocksOf(lesson, 'example')) {
      const result = await contextFor(example.code, example.stdin);

      if (example.raises) {
        /*
         * An example that declares `raises` is a deliberate demonstration of a
         * failure — Chapter 1 lesson 2 is built out of them. It is held to the
         * same standard as a working one: the exception and the traceback must
         * be what Python really produces.
         */
        expect(
          result.error,
          `${lesson.slug}: this example declares it raises, but it succeeded`,
        ).not.toBeNull();
        expect(result.error?.type, `${lesson.slug}: wrong exception`).toBe(example.raises.type);
        expect(result.error?.traceback, `${lesson.slug}: traceback is stale`).toBe(
          example.raises.traceback,
        );
      } else {
        expect(result.error, `${lesson.slug}: an example must not fail`).toBeNull();
      }

      expect(result.stdout, `${lesson.slug}: example output is stale`).toBe(example.output);
    }
  });
});

describe('every fix block shows what really happens', () => {
  it.each(ALL_LESSONS)('$lesson.slug', async ({ lesson }) => {
    for (const fix of blocksOf(lesson, 'fix')) {
      const broken = await contextFor(fix.broken, fix.stdin);

      if (fix.traceback !== undefined) {
        expect(
          broken.error,
          `${lesson.slug}/${fix.id}: this block says it stops, but the code ran`,
        ).not.toBeNull();
        expect(broken.error?.traceback, `${lesson.slug}/${fix.id}: traceback is stale`).toBe(
          fix.traceback,
        );
      } else {
        /*
         * A block that runs and is wrong. The code must actually run — a
         * broken-but-running example that started raising would leave the
         * lesson describing an outcome the learner never sees.
         */
        expect(
          broken.error,
          `${lesson.slug}/${fix.id}: this block says it runs, but the code stopped`,
        ).toBeNull();
        expect(broken.stdout, `${lesson.slug}/${fix.id}: wrong output is stale`).toBe(
          fix.wrongOutput,
        );
      }

      // Whatever it did before, it must not still do it afterwards.
      const fixedRun = await contextFor(fix.solution, fix.stdin);
      expect(
        fixedRun.stdout === broken.stdout && fixedRun.error === broken.error,
        `${lesson.slug}/${fix.id}: the solution behaves exactly like the broken code`,
      ).toBe(false);
    }
  });
});

describe('every trace block matches the tracer', () => {
  it.each(ALL_LESSONS)('$lesson.slug', async ({ lesson }) => {
    for (const trace of blocksOf(lesson, 'trace')) {
      const session = createLabSession();
      try {
        const generated = await session.trace(trace.code);
        // `note` is the only authored part of a step; line and state are not.
        const committed = trace.steps.map(({ line, state }) => ({ line, state }));
        expect(committed, `${lesson.slug}: trace steps are stale`).toEqual(generated);
      } finally {
        session.close();
      }
    }
  });
});

describe('every solution passes its own check', () => {
  it.each(ALL_LESSONS)('$lesson.slug drills', async ({ lesson }) => {
    for (const drill of blocksOf(lesson, 'drill')) {
      /*
       * The solution is the **whole** program, not an addition to the starter.
       *
       * This used to run `starter + solution`, which is wrong whenever the
       * starter is code the learner edits rather than adds to — commenting a
       * line out, or fixing a value. Concatenating then ran the original lines
       * twice and the check failed on a correct answer.
       */
      const context = await contextFor(drill.solution, drill.stdin);
      expect(drill.check(context), `${lesson.slug}/${drill.id}: own answer fails own check`).toBe(
        true,
      );
    }
  });

  it.each(ALL_LESSONS)('$lesson.slug fixes', async ({ lesson }) => {
    for (const fix of blocksOf(lesson, 'fix')) {
      const context = await contextFor(fix.solution, fix.stdin);
      expect(fix.check(context), `${lesson.slug}/${fix.id}: own answer fails own check`).toBe(true);
    }
  });

  it.each(ALL_LESSONS)('$lesson.slug labs', async ({ lesson }) => {
    for (const lab of blocksOf(lesson, 'lab')) {
      const context = await contextFor(lab.solution.join('\n'), lab.stdin);
      for (const objective of lab.objectives) {
        expect(
          objective.check(context),
          `${lesson.slug}/${objective.id}: the lab's own solution does not complete it`,
        ).toBe(true);
      }
    }
  });
});

describe('a hint ladder never ends with the answer', () => {
  it.each(ALL_LESSONS)('$lesson.slug', ({ lesson }) => {
    const exercises = [...blocksOf(lesson, 'drill'), ...blocksOf(lesson, 'fix')];
    for (const exercise of exercises) {
      const last = exercise.hints.at(-1) ?? '';
      /*
       * Compared with whitespace removed, because "print( "Hello!" )" and
       * `print("Hello!")` are the same giveaway. A learner at the bottom of the
       * ladder should still have something left to work out.
       */
      const squashed = (text: string) => text.replace(/\s+/g, '');
      expect(
        squashed(last).includes(squashed(exercise.solution)),
        `${lesson.slug}/${exercise.id}: the last hint contains the answer`,
      ).toBe(false);
    }
  });
});

describe('lessons are shaped like lessons', () => {
  it.each(ALL_LESSONS)('$lesson.slug has practice in it', ({ lesson }) => {
    const producing = lesson.blocks.filter((block) => ['drill', 'fix', 'lab'].includes(block.kind));
    expect(producing.length, `${lesson.slug} never asks the learner to write code`).toBeGreaterThan(
      0,
    );
  });

  it('varies the weight across a chapter', () => {
    for (const chapter of ALL_CHAPTERS) {
      const weights = new Set(chapter.lessons.map((lesson) => lesson.weight));
      expect(weights.size, `${chapter.slug} is all one weight`).toBeGreaterThan(1);
    }
  });

  it('gives every exercise in a chapter a distinct id', () => {
    const ids = ALL_LESSONS.flatMap(({ lesson }) =>
      [...blocksOf(lesson, 'drill'), ...blocksOf(lesson, 'fix')].map(
        (exercise) => `${lesson.slug}/${exercise.id}`,
      ),
    );
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('the chapter test', () => {
  it.each(ALL_CHAPTERS)('$slug satisfies the schema', (chapter) => {
    const parsed = pythonChapterSchema.safeParse(chapter);
    if (!parsed.success) {
      throw new Error(
        `${chapter.slug} does not satisfy the chapter schema:\n` +
          parsed.error.issues.map((issue) => `  - ${issue.message}`).join('\n'),
      );
    }
  });

  it.each(ALL_CHAPTERS)('$slug has a lab its own solution completes', async (chapter) => {
    const context = await contextFor(chapter.test.lab.solution.join('\n'), chapter.test.lab.stdin);
    for (const objective of chapter.test.lab.objectives) {
      expect(
        objective.check(context),
        `${chapter.slug}/${objective.id}: the test lab's own solution does not complete it`,
      ).toBe(true);
    }
  });

  it.each(ALL_CHAPTERS)('$slug recycles nothing from its lessons', (chapter) => {
    /*
     * At a hundred percent bar, a question the learner already answered in a
     * lesson is a free pass. The milestone gate in the other courses enforces
     * the same rule on both the text and the ids, and for the same reason.
     */
    const askedInLessons = new Set<string>();
    const idsInLessons = new Set<string>();
    for (const lesson of chapter.lessons) {
      for (const block of lesson.blocks) {
        if (block.kind !== 'quiz' && block.kind !== 'checkpoint') continue;
        for (const question of block.questions) {
          askedInLessons.add(question.question.trim().toLowerCase());
          idsInLessons.add(question.id);
        }
      }
    }

    for (const question of chapter.test.questions) {
      expect(
        askedInLessons.has(question.question.trim().toLowerCase()),
        `${chapter.slug}: test question repeats a lesson question verbatim`,
      ).toBe(false);
      expect(
        idsInLessons.has(question.id),
        `${chapter.slug}: test question "${question.id}" reuses a lesson question id`,
      ).toBe(false);
    }
  });

  it.each(ALL_CHAPTERS)('$slug spreads its correct answers around', (chapter) => {
    /*
     * Authors write the correct option first by habit. The runner shuffles, so
     * this would not reach a learner — but a content file where every answer is
     * index zero is a sign the questions were written on autopilot, and the
     * distractors get less thought than the answer.
     *
     * Every question in the chapter counts, lesson quizzes included. The first
     * draft of this checked the test alone and passed while all thirteen lesson
     * answers sat at index zero.
     */
    const lessonQuestions = chapter.lessons.flatMap((lesson) =>
      lesson.blocks.flatMap((block) =>
        block.kind === 'quiz' || block.kind === 'checkpoint' ? block.questions : [],
      ),
    );
    const positions = [...lessonQuestions, ...chapter.test.questions].map(
      (question) => question.answer,
    );
    const commonest = Math.max(
      ...[0, 1, 2, 3].map((index) => positions.filter((position) => position === index).length),
    );
    expect(
      commonest,
      `${chapter.slug}: more than half the test answers sit in one position`,
    ).toBeLessThanOrEqual(Math.ceil(positions.length / 2));
  });
});
