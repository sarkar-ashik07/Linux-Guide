/**
 * Runtime validation for lesson content.
 *
 * Content is authored by hand, so it is validated like untrusted input. The
 * schema runs in CI over every lesson; it is not invoked at request time.
 */

import { z } from 'zod';

const richText = z.string().trim().min(1);

/** Lesson ids are `PP-NNN` — phase, then a gapped sequence for later inserts. */
export const lessonIdSchema = z.string().regex(/^\d{2}-\d{3}$/, 'expected the form 00-010');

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
  reject: z.array(z.string()),
  hint: richText.optional(),
  explain: richText,
});

export const objectiveSchema = z.object({
  id: slugSchema,
  text: richText,
  check: z.function(),
});

export const terminalTaskSchema = z.object({
  brief: richText,
  cwd: z.string().startsWith('/').optional(),
  objectives: z.array(objectiveSchema).min(1),
  solution: z.array(z.string().min(1)).min(1),
});

export const quizQuestionSchema = z.object({
  id: slugSchema,
  question: richText,
  options: z.array(richText).min(2).max(4),
  answer: z.number().int().nonnegative(),
  explain: richText,
});

export const lessonSeoSchema = z.object({
  // Search results truncate around 160 characters; a longer description is a
  // silent quality bug, so it fails the build instead.
  description: z.string().trim().min(50).max(160),
  keywords: z.array(z.string().min(2)).min(3).max(10),
});

export const lessonSchema = z
  .object({
    id: lessonIdSchema,
    slug: slugSchema,
    phase: z.number().int().min(0).max(10),
    title: z.string().trim().min(1).max(70),
    tagline: richText,
    estimatedMinutes: z.number().int().min(3).max(60),
    prerequisites: z.array(lessonIdSchema),
    outcomes: z.array(richText).min(1),
    body: z.array(proseBlockSchema).min(1),
    commands: z.array(commandReferenceSchema),
    drills: z.array(drillSchema).min(1),
    terminal: terminalTaskSchema.optional(),
    quiz: z.array(quizQuestionSchema).min(1),
    realMachineLab: richText,
    seo: lessonSeoSchema,
  })
  .superRefine((lesson, context) => {
    // The id's phase prefix and the phase field must agree, or navigation and
    // ordering silently disagree with each other.
    const declaredPhase = Number.parseInt(lesson.id.slice(0, 2), 10);
    if (declaredPhase !== lesson.phase) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['phase'],
        message: `id ${lesson.id} implies phase ${declaredPhase}, but phase is ${lesson.phase}`,
      });
    }

    for (const [index, question] of lesson.quiz.entries()) {
      if (question.answer >= question.options.length) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['quiz', index, 'answer'],
          message: `answer index ${question.answer} is out of range`,
        });
      }
    }

    const drillIds = lesson.drills.map((drill) => drill.id);
    if (new Set(drillIds).size !== drillIds.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['drills'],
        message: 'drill ids must be unique within a lesson',
      });
    }
  });

export const phaseSchema = z.object({
  number: z.number().int().min(0).max(10),
  slug: slugSchema,
  title: z.string().trim().min(1),
  blurb: richText,
  goal: richText,
  securityAngle: richText.optional(),
});
