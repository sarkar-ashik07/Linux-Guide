/**
 * The gates on a Python lesson.
 *
 * Freedom to choose blocks is freedom to write a lesson with no practice in it.
 * These are the floor, and they are checked by walking the array, which is
 * cheap. They are build gates in the same spirit as the 25-word sentence rule:
 * a rule nobody has to remember, because the build remembers it.
 *
 * The rules and their reasons are in `docs/curriculum/python/teaching-model.md`.
 */

import { z } from 'zod';
import { proseBlockSchema, quizQuestionSchema, recapSchema } from './schema';
import {
  LESSON_WEIGHTS,
  PASSIVE_BLOCKS,
  PRODUCING_BLOCKS,
  WEIGHT_MINUTES,
  type LessonWeight,
  type PythonBlock,
  type PythonLessonInput,
} from './python-types';

const prose = z.array(proseBlockSchema).min(1);

/**
 * The answers `input()` reads, in order.
 *
 * Optional everywhere, because almost no block calls `input()`. A block that
 * does and omits this raises `EOFError` — which is real Python behaviour, and
 * a gate replaying the block will show it rather than let it pass.
 */
const stdin = z.array(z.string()).optional();

/** Three or four rungs, and the last one is never the answer. */
const hintLadder = z
  .array(z.string().min(1))
  .min(3, 'A hint ladder needs at least three rungs.')
  .max(5, 'More than five hints is a lesson that needed splitting.');

const readBlock = z.object({
  kind: z.literal('read'),
  title: z.string().min(1).optional(),
  body: prose,
});

const exampleBlock = z.object({
  kind: z.literal('example'),
  title: z.string().min(1).optional(),
  intro: prose.optional(),
  code: z.string().min(1),
  output: z.string(),
  stdin,
  raises: z.object({ type: z.string().min(1), traceback: z.string().min(1) }).optional(),
  note: prose.optional(),
});

const predictBlock = z
  .object({
    kind: z.literal('predict'),
    code: z.string().min(1),
    stdin,
    question: z.string().min(1),
    options: z.array(z.string().min(1)).min(3).max(4),
    answer: z.number().int().min(0),
    whenRight: z.string().min(1),
    whenWrong: z.string().min(1),
  })
  .refine((block) => block.answer < block.options.length, {
    message: 'The answer index is past the end of the options.',
  })
  /*
   * A wrong prediction may never be told the right one. This is
   * non-negotiable 3 from CLAUDE.md, applied to a new block: one wrong click
   * used to paint the correct option green in the Linux course, and that bug
   * is the reason the rule exists.
   */
  .refine(
    (block) => {
      const correct = block.options[block.answer];
      // An `answer` pointing outside `options` is the previous rule's problem.
      // There is nothing to give away when there is no correct option to name.
      return correct === undefined || !block.whenWrong.includes(correct);
    },
    { message: 'whenWrong states the correct option. Say what to run and watch instead.' },
  );

const traceBlock = z.object({
  kind: z.literal('trace'),
  intro: prose.optional(),
  code: z.string().min(1),
  steps: z
    .array(
      z.object({
        line: z.number().int().positive(),
        state: z.record(z.string(), z.string()),
        note: z.string().min(1).optional(),
      }),
    )
    .min(2, 'A trace of one row is an example, not a trace.')
    .max(60, 'A trace past sixty rows is unreadable. Shorten the snippet.'),
});

const referenceBlock = z.object({
  kind: z.literal('reference'),
  title: z.string().min(1).optional(),
  rows: z.array(z.object({ syntax: z.string().min(1), meaning: z.string().min(1) })).min(1),
});

const drillBlock = z.object({
  kind: z.literal('drill'),
  id: z.string().min(1),
  prompt: z.string().min(1),
  starter: z.string().optional(),
  solution: z.string().min(1),
  check: z.function(),
  stdin,
  hints: hintLadder,
  explain: z.string().min(1),
});

const fixBlock = z.object({
  kind: z.literal('fix'),
  id: z.string().min(1),
  broken: z.string().min(1),
  traceback: z.string().min(1).optional(),
  wrongOutput: z.string().min(1).optional(),
  goal: z.string().min(1),
  solution: z.string().min(1),
  check: z.function(),
  stdin,
  hints: hintLadder,
  explain: z.string().min(1),
});

const labBlock = z.object({
  kind: z.literal('lab'),
  brief: prose,
  objectives: z
    .array(z.object({ id: z.string().min(1), text: z.string().min(1), check: z.function() }))
    .min(1),
  solution: z.array(z.string()).min(1),
  stdin,
});

const quizBlock = z.object({
  kind: z.literal('quiz'),
  questions: z.array(quizQuestionSchema).min(1),
});

const checkpointBlock = z.object({
  kind: z.literal('checkpoint'),
  fromChapter: z.number().int().positive(),
  questions: z
    .array(quizQuestionSchema)
    .min(1)
    .max(3, 'A checkpoint is a reminder, not a test. Three questions is the ceiling.'),
});

const recapBlock = z.object({ kind: z.literal('recap'), recap: recapSchema });

/**
 * Every block whose shape is a plain object.
 *
 * `predict` is not one of them: its refinements make it a `ZodEffects`, which a
 * discriminated union will not take. It is unioned back on below, so the two
 * together still cover the whole set.
 */
const plainBlockSchema = z.discriminatedUnion('kind', [
  readBlock,
  exampleBlock,
  traceBlock,
  referenceBlock,
  drillBlock,
  fixBlock,
  labBlock,
  quizBlock,
  checkpointBlock,
  recapBlock,
]);

export const pythonBlockSchema = z.union([plainBlockSchema, predictBlock]);

/** Every rule that needs to see the whole block list at once. */
function checkBlockList(blocks: PythonBlock[], ctx: z.RefinementCtx): void {
  const kinds = blocks.map((block) => block.kind);

  if (!kinds.includes('read')) {
    ctx.addIssue({ code: 'custom', message: 'Every lesson needs at least one read block.' });
  }
  if (kinds.at(-1) !== 'recap') {
    ctx.addIssue({ code: 'custom', message: 'Every lesson ends on a recap block.' });
  }
  if (kinds.filter((kind) => kind === 'recap').length !== 1) {
    ctx.addIssue({ code: 'custom', message: 'A lesson has exactly one recap.' });
  }

  /*
   * A lesson that introduces runnable syntax must make the learner produce
   * code. Reading and choosing are not producing, and a lesson that only reads
   * and quizzes is a document with questions attached.
   */
  const teachesSyntax = kinds.includes('example') || kinds.includes('reference');
  const produces = kinds.some((kind) => PRODUCING_BLOCKS.includes(kind));
  if (teachesSyntax && !produces) {
    ctx.addIssue({
      code: 'custom',
      message:
        'This lesson shows syntax but never asks the learner to write any. ' +
        'Add a drill, a fix or a lab.',
    });
  }

  // Four screens of prose in a row is a document, not a lesson.
  let run = 0;
  for (const kind of kinds) {
    run = PASSIVE_BLOCKS.includes(kind) ? run + 1 : 0;
    if (run > 3) {
      ctx.addIssue({
        code: 'custom',
        message: 'More than three non-interactive blocks in a row. Break them up.',
      });
      break;
    }
  }

  /*
   * A fix block says how its code is broken: it either stops with a traceback
   * or runs and prints the wrong thing. Exactly one, because "neither" means
   * the block never showed the learner what was wrong, and "both" cannot happen.
   */
  for (const block of blocks) {
    if (block.kind !== 'fix') continue;
    const ways = [block.traceback, block.wrongOutput].filter((value) => value !== undefined).length;
    if (ways !== 1) {
      ctx.addIssue({
        code: 'custom',
        message:
          `Fix block "${block.id}" must set exactly one of traceback or wrongOutput — ` +
          'either it stops, or it runs and is wrong.',
      });
    }
  }

  /*
   * A prediction has to come before the demonstration of **the same** code, or
   * the learner has already been told the answer.
   *
   * The first version of this compared positions: the first predict had to
   * precede the first example. That is too blunt and it rejected correct
   * lessons. Chapter 1 lesson 5 shows `2 + 3` early and predicts `10 / 2`
   * later; the example gives nothing away about the prediction, because they
   * are different code. What matters is overlap, not order of kinds.
   */
  blocks.forEach((block, index) => {
    if (block.kind !== 'predict') return;
    const spoiled = blocks.slice(0, index).some((earlier) => {
      if (earlier.kind !== 'example') return false;
      return earlier.code.includes(block.code) || block.code.includes(earlier.code);
    });
    if (spoiled) {
      ctx.addIssue({
        code: 'custom',
        message:
          'An earlier example already runs this code, so the predict block asks about ' +
          'something the learner has been shown.',
      });
    }
  });
}

/** `weight` is a promise about the block list, and this is where it is kept. */
function checkWeight(lesson: PythonLessonInput, ctx: z.RefinementCtx): void {
  const { min, max } = WEIGHT_MINUTES[lesson.weight];
  if (lesson.minutes < min || lesson.minutes > max) {
    ctx.addIssue({
      code: 'custom',
      path: ['minutes'],
      message: `A ${lesson.weight} lesson runs ${String(min)}–${String(max)} minutes.`,
    });
  }

  if (lesson.weight !== 'heavy') return;

  /*
   * A heavy lesson earns its length with practice, a trace, or both.
   *
   * The first draft of this rule demanded a trace outright. Chapter 1 lesson 2
   * is the counter-example that corrected it: the lesson is about reading a
   * traceback, it is the heaviest in Part I, and a trace of working code would
   * teach nothing there. It earns its weight with five broken programs to
   * repair instead. So the rule asks for four exercises always, and then for a
   * trace *or* a fifth exercise — either is enough to prove the lesson is not
   * just long prose.
   */
  const kinds = lesson.blocks.map((block) => block.kind);
  const exercises = kinds.filter((kind) => PRODUCING_BLOCKS.includes(kind)).length;

  if (exercises < 4) {
    ctx.addIssue({
      code: 'custom',
      message: 'A heavy lesson needs at least four exercise blocks.',
    });
  }
  if (!kinds.includes('trace') && exercises < 5) {
    ctx.addIssue({
      code: 'custom',
      message:
        'A heavy lesson needs a trace, or a fifth exercise instead. Heavy means a ' +
        'trap or a pivot, and neither survives being explained in prose alone.',
    });
  }
}

export const pythonLessonSchema = z
  .object({
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slugs are lower-case words joined by dashes.'),
    title: z.string().min(1),
    summary: z.string().min(50).max(160),
    minutes: z.number().int().positive(),
    weight: z.enum(LESSON_WEIGHTS as [LessonWeight, ...LessonWeight[]]),
    objectives: z.array(z.string().min(1)).min(3).max(5),
    blocks: z.array(pythonBlockSchema).min(2),
  })
  .strict()
  .superRefine((lesson, ctx) => {
    const blocks = lesson.blocks as PythonBlock[];
    checkBlockList(blocks, ctx);
    checkWeight(lesson as PythonLessonInput, ctx);
  });

/** `test`, `milestone` and `project` all collide with a route. */
export const RESERVED_PYTHON_SLUGS = ['test', 'milestone', 'project'];

/**
 * The chapter test: questions **and** a terminal stage.
 *
 * The lab is required rather than optional, which is the rule CLAUDE.md already
 * states for the other courses. A test without one grades recall, and recall is
 * not what this course claims to teach.
 */
export const pythonChapterTestSchema = z
  .object({
    questions: z
      .array(quizQuestionSchema)
      .min(8, 'A chapter test needs at least eight questions to mean anything.'),
    lab: labBlock.omit({ kind: true }),
  })
  .strict();

export const pythonChapterSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(1),
    summary: z.string().min(20).max(200),
    goal: z.string().min(20).max(160),
    // 60 is the floor the other two courses use, and it is the point below
    // which an intro is a restated title rather than a paragraph.
    intro: z.string().min(60),
    lessons: z.array(pythonLessonSchema).min(1),
    test: pythonChapterTestSchema,
  })
  .strict()
  .superRefine((chapter, ctx) => {
    for (const lesson of chapter.lessons) {
      if (RESERVED_PYTHON_SLUGS.includes(lesson.slug)) {
        ctx.addIssue({
          code: 'custom',
          message: `"${lesson.slug}" is a reserved slug — it collides with an exam route.`,
        });
      }
    }

    const slugs = chapter.lessons.map((lesson) => lesson.slug);
    if (new Set(slugs).size !== slugs.length) {
      ctx.addIssue({ code: 'custom', message: 'Two lessons in this chapter share a slug.' });
    }

    /*
     * A chapter may not be all one weight.
     *
     * Three heavy lessons in a row exhausts a beginner, and five light ones in
     * a row teach nothing. This is the cheapest possible check on pacing, and
     * it catches the drift that happens when a chapter is written over weeks.
     */
    const weights = new Set(chapter.lessons.map((lesson) => lesson.weight));
    if (chapter.lessons.length >= 3 && weights.size === 1) {
      ctx.addIssue({
        code: 'custom',
        message: 'Every lesson in this chapter has the same weight. Vary the pacing.',
      });
    }
  });
