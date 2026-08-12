/**
 * Runtime validation for authored content.
 *
 * Content is written by hand, so it is validated like untrusted input. These
 * schemas run in CI over the whole programme; they are never invoked at request
 * time.
 *
 * The rules encode editorial standards, not just type safety. A summary that is
 * too long, a lesson with no way to check understanding, or a test question
 * with duplicate options are all content bugs, and they fail the build in the
 * same way a type error would.
 */

import { z } from 'zod';

const richText = z.string().trim().min(1);

const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'expected a lowercase kebab-case slug');

export const proseBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('paragraph'), text: richText }),
  z.object({ type: z.literal('heading'), text: richText }),
  z.object({
    type: z.literal('list'),
    ordered: z.boolean().optional(),
    items: z.array(richText).min(1),
  }),
  z.object({ type: z.literal('note'), text: richText }),
  z.object({ type: z.literal('warning'), text: richText }),
  z.object({
    type: z.literal('terminal'),
    caption: richText.optional(),
    lines: z.array(z.string()).min(1),
  }),
  z.object({
    type: z.literal('table'),
    headers: z.array(richText).min(1),
    rows: z.array(z.array(richText).min(1)).min(1),
  }),
]);

export const commandReferenceSchema = z.object({
  command: z.string().trim().min(1),
  description: richText,
});

export const drillSchema = z.object({
  id: slugSchema,
  prompt: richText,
  answer: z.string().trim().min(1),
  accept: z.array(z.string().min(1)).min(1),
  reject: z.array(z.string()).min(1, 'state at least one input that must not pass'),
  hint: richText.optional(),
  explain: richText,
});

export const objectiveSchema = z.object({
  id: slugSchema,
  text: richText,
  check: z.function(),
});

export const labSchema = z.object({
  brief: richText,
  cwd: z.string().startsWith('/').optional(),
  objectives: z.array(objectiveSchema).min(1),
  solution: z.array(z.string().min(1)).min(1),
  solutionMayFail: z.boolean().optional(),
});

export const quizQuestionSchema = z
  .object({
    id: slugSchema,
    question: richText,
    options: z.array(richText).min(2).max(4),
    answer: z.number().int().nonnegative(),
    explain: richText,
  })
  .superRefine((question, context) => {
    if (question.answer >= question.options.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['answer'],
        message: `answer index ${question.answer} is out of range`,
      });
    }
    if (new Set(question.options).size !== question.options.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['options'],
        message: 'options must be distinct',
      });
    }
  });

export const recapSchema = z.object({
  points: z.array(richText).min(2, 'a recap with one point is not a recap'),
  // Long enough to be a real instruction rather than "try it yourself".
  homework: richText.min(40),
});

export const lessonSeoSchema = z.object({
  description: z.string().trim().min(50).max(160),
  keywords: z.array(z.string().min(2)).min(3).max(10),
});

export const lessonSchema = z
  .object({
    slug: slugSchema,
    title: z.string().trim().min(1).max(70),
    // Doubles as the meta description, so it carries that length rule. One
    // sentence written once, used in the lesson list and in search results.
    summary: z.string().trim().min(50).max(160),
    minutes: z.number().int().min(3).max(30),
    objectives: z.array(richText).min(1).max(5),
    read: z.array(proseBlockSchema).min(1),
    commands: z.array(commandReferenceSchema),
    drills: z.array(drillSchema),
    lab: labSchema.optional(),
    // Every lesson must check understanding, even one with nothing to type.
    quiz: z.array(quizQuestionSchema).min(1),
    recap: recapSchema,
    seo: lessonSeoSchema.optional(),
  })
  .superRefine((lesson, context) => {
    const drillIds = lesson.drills.map((drill) => drill.id);
    if (new Set(drillIds).size !== drillIds.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['drills'],
        message: 'drill ids must be unique within a lesson',
      });
    }

    const quizIds = lesson.quiz.map((question) => question.id);
    if (new Set(quizIds).size !== quizIds.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['quiz'],
        message: 'quiz ids must be unique within a lesson',
      });
    }

    // A lesson that lists commands must give the learner a chance to type them.
    if (lesson.commands.length > 0 && lesson.drills.length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['drills'],
        message: 'a lesson that introduces commands must drill at least one of them',
      });
    }
  });

export const testItemSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('quiz') }).merge(quizQuestionSchema.innerType()),
  z.object({ kind: z.literal('command') }).merge(drillSchema),
]);

export const chapterTestSchema = z
  .object({
    items: z.array(testItemSchema).min(5, 'a chapter test needs at least five items'),
  })
  .superRefine((test, context) => {
    const ids = test.items.map((item) => item.id);
    if (new Set(ids).size !== ids.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['items'],
        message: 'test item ids must be unique',
      });
    }

    // Recognising an answer and producing one are different skills, and only
    // the second is the point of the course.
    if (!test.items.some((item) => item.kind === 'command')) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['items'],
        message: 'a chapter test must ask the learner to type at least one command',
      });
    }
  });

/**
 * Slugs that cannot be lesson names.
 *
 * A lesson lives at `/learning/<course>/<chapter>/<lesson>` and its chapter
 * test at `/learning/<course>/<chapter>/test`. A lesson slugged `test` would
 * sit at the same URL and be permanently unreachable, so it fails the build
 * rather than the routing.
 */
export const RESERVED_LESSON_SLUGS = ['test'];

export const chapterSchema = z
  .object({
    slug: slugSchema,
    title: z.string().trim().min(1).max(60),
    goal: richText,
    intro: richText.min(60),
    lessons: z.array(lessonSchema).min(1),
    test: chapterTestSchema,
  })
  .superRefine((chapter, context) => {
    const slugs = chapter.lessons.map((lesson) => lesson.slug);

    if (new Set(slugs).size !== slugs.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['lessons'],
        message: 'lesson slugs must be unique within a chapter',
      });
    }

    for (const [index, slug] of slugs.entries()) {
      if (RESERVED_LESSON_SLUGS.includes(slug)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['lessons', index, 'slug'],
          message: `"${slug}" is a reserved URL segment and cannot be a lesson slug`,
        });
      }
    }
  });

export const courseSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1).max(60),
  subtitle: richText,
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  description: richText.min(80),
  chapters: z.array(chapterSchema).min(1),
});

// ---------------------------------------------------------------------------
// Plain language
// ---------------------------------------------------------------------------

/**
 * The longest a sentence may be, in words.
 *
 * This course is read by people who are already struggling with unfamiliar
 * words. A long sentence is where they lose the thread, so length is treated
 * as a build error rather than a style preference. Twenty-five is generous;
 * most sentences here are under fifteen.
 */
export const MAX_SENTENCE_WORDS = 25;

/** Words that assume the reader already knows the thing being explained. */
export const BANNED_WORDS = ['obviously', 'simply', 'just simply', 'as you know', 'of course'];

/**
 * Splits prose into sentences for the length check.
 *
 * Inline code is removed first: `sort | uniq -c | sort -rn` is one idea to a
 * reader, but a naive word count would score it as six, and abbreviations
 * inside code would split the sentence in the wrong places.
 */
export function toSentences(text: string): string[] {
  return text
    .replace(/`[^`]*`/g, 'CODE')
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

export function countWords(sentence: string): number {
  return sentence.split(/\s+/).filter(Boolean).length;
}

/** Every sentence in `text` that breaks the length rule. */
export function longSentences(text: string): string[] {
  return toSentences(text).filter((sentence) => countWords(sentence) > MAX_SENTENCE_WORDS);
}

/** Every banned word found in `text`, lowercased. */
export function bannedWordsIn(text: string): string[] {
  const haystack = text.toLowerCase();
  return BANNED_WORDS.filter((word) => new RegExp(`\\b${word}\\b`).test(haystack));
}
