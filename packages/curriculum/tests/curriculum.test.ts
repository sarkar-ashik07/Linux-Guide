/**
 * Curriculum validation.
 *
 * These are not unit tests of application logic — they are quality gates on
 * hand-authored content. A lesson that cannot be completed, or a drill whose
 * own model answer would be marked wrong, is a production incident. Catching
 * that needs a test run, not a human clicking through every lesson.
 */

import { createMintShell, stripAnsi } from '@linuxguide/vsh';
import { describe, expect, it } from 'vitest';
import { drillAccepts, normalizeAnswer } from '../src/index';
import { PHASES } from '../src/phases';
import { LESSONS, getNextAvailableLesson, isUnlocked } from '../src/registry';
import { lessonSchema, phaseSchema } from '../src/schema';
import type { Lesson } from '../src/types';

describe('phases', () => {
  it.each(PHASES)('phase $number ($title) matches the schema', (phase) => {
    expect(() => phaseSchema.parse(phase)).not.toThrow();
  });

  it('numbers phases contiguously from zero', () => {
    expect(PHASES.map((phase) => phase.number)).toEqual([...PHASES.keys()]);
  });
});

describe('lesson shape', () => {
  it('has at least one lesson', () => {
    expect(LESSONS.length).toBeGreaterThan(0);
  });

  it.each(LESSONS)('$id $title matches the schema', (lesson) => {
    const result = lessonSchema.safeParse(lesson);
    if (!result.success) {
      throw new Error(
        `${lesson.id} failed validation:\n${result.error.issues
          .map((issue) => `  ${issue.path.join('.')}: ${issue.message}`)
          .join('\n')}`,
      );
    }
  });

  it('gives every lesson a unique id', () => {
    const ids = LESSONS.map((lesson) => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every lesson a unique slug', () => {
    // Slugs are permanent URLs; a collision would silently shadow a lesson.
    const slugs = LESSONS.map((lesson) => lesson.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('references only phases that exist', () => {
    const known = new Set(PHASES.map((phase) => phase.number));
    for (const lesson of LESSONS) expect(known).toContain(lesson.phase);
  });

  it('keeps lessons in ascending id order', () => {
    const ids = LESSONS.map((lesson) => lesson.id);
    expect(ids).toEqual([...ids].sort());
  });
});

describe('prerequisite graph', () => {
  it('resolves every prerequisite to a real lesson', () => {
    const known = new Set(LESSONS.map((lesson) => lesson.id));
    for (const lesson of LESSONS) {
      for (const prerequisite of lesson.prerequisites) {
        expect(known, `${lesson.id} requires ${prerequisite}`).toContain(prerequisite);
      }
    }
  });

  it('never depends on a lesson that comes later', () => {
    // A forward reference would make the lesson permanently unreachable.
    const position = new Map(LESSONS.map((lesson, index) => [lesson.id, index]));
    for (const lesson of LESSONS) {
      const own = position.get(lesson.id) ?? 0;
      for (const prerequisite of lesson.prerequisites) {
        expect(position.get(prerequisite) ?? Infinity).toBeLessThan(own);
      }
    }
  });

  it('leaves the first lesson with no prerequisites', () => {
    expect(LESSONS[0]?.prerequisites).toEqual([]);
  });

  it('unlocks the whole curriculum by completing lessons in order', () => {
    const completed = new Set<string>();
    for (const _ of LESSONS) {
      const next = getNextAvailableLesson(completed);
      expect(next, `stuck after ${completed.size} lessons`).toBeDefined();
      completed.add(next!.id);
    }
    expect(completed.size).toBe(LESSONS.length);
    expect(getNextAvailableLesson(completed)).toBeUndefined();
  });

  it('locks a lesson whose prerequisites are unmet', () => {
    const gated = LESSONS.find((lesson) => lesson.prerequisites.length > 0);
    expect(gated).toBeDefined();
    expect(isUnlocked(gated!.id, new Set())).toBe(false);
  });
});

describe('drills', () => {
  const drills = LESSONS.flatMap((lesson) =>
    lesson.drills.map((drill) => ({ lesson, drill, name: `${lesson.id}/${drill.id}` })),
  );

  it.each(drills)('$name accepts its own model answer', ({ drill }) => {
    // The single most important content test: if a drill's stated answer would
    // be marked wrong, the lesson is uncompletable.
    expect(drillAccepts(drill, drill.answer)).toBe(true);
  });

  it.each(drills)('$name rejects the inputs it says it should', ({ drill }) => {
    for (const wrong of drill.reject) {
      expect(drillAccepts(drill, wrong), `should have rejected "${wrong}"`).toBe(false);
    }
  });

  it.each(drills)('$name rejects empty and whitespace input', ({ drill }) => {
    expect(drillAccepts(drill, '')).toBe(false);
    expect(drillAccepts(drill, '   ')).toBe(false);
  });

  it.each(drills)('$name has patterns that compile', ({ drill }) => {
    for (const pattern of drill.accept) {
      expect(() => new RegExp(pattern, 'i')).not.toThrow();
    }
  });

  it.each(drills)('$name is anchored so it cannot match a substring', ({ drill }) => {
    // An unanchored pattern would accept "rm -rf / ; ls -a" for an `ls -a` drill.
    for (const pattern of drill.accept) {
      expect(pattern.startsWith('^'), `"${pattern}" is missing a start anchor`).toBe(true);
      expect(pattern.endsWith('$'), `"${pattern}" is missing an end anchor`).toBe(true);
    }
  });

  it.each(drills)('$name states at least one rejected input', ({ drill }) => {
    // Without a negative case, an over-broad pattern passes every other test.
    expect(drill.reject.length).toBeGreaterThan(0);
  });

  it('normalises whitespace when matching', () => {
    const drill = { accept: ['^ls -a$'] };
    expect(drillAccepts(drill, '  ls    -a  ')).toBe(true);
    expect(normalizeAnswer('  ls    -a  ')).toBe('ls -a');
  });
});

describe('terminal tasks', () => {
  const tasks = LESSONS.filter(
    (lesson): lesson is Lesson & { terminal: NonNullable<Lesson['terminal']> } =>
      lesson.terminal !== undefined,
  );

  it.each(tasks)('$id is completable by running its own solution', (lesson) => {
    const shell = createMintShell();
    if (lesson.terminal.cwd) shell.execute(`cd ${lesson.terminal.cwd}`);

    const satisfied = new Set<string>();
    for (const line of lesson.terminal.solution) {
      const result = shell.execute(line);
      const output = stripAnsi(result.stdout);
      for (const objective of lesson.terminal.objectives) {
        if (satisfied.has(objective.id)) continue;
        if (objective.check({ line: line.trim(), shell, output })) satisfied.add(objective.id);
      }
    }

    const unmet = lesson.terminal.objectives
      .filter((objective) => !satisfied.has(objective.id))
      .map((objective) => objective.id);
    expect(unmet, `${lesson.id} solution left objectives unmet`).toEqual([]);
  });

  it.each(tasks)('$id has a solution where every command succeeds', (lesson) => {
    const shell = createMintShell();
    if (lesson.terminal.cwd) shell.execute(`cd ${lesson.terminal.cwd}`);

    for (const line of lesson.terminal.solution) {
      const result = shell.execute(line);
      // A solution that produces errors teaches the wrong thing if revealed.
      expect(stripAnsi(result.stderr), `"${line}" wrote to stderr`).toBe('');
    }
  });

  it.each(tasks)('$id has unique objective ids', (lesson) => {
    const ids = lesson.terminal.objectives.map((objective) => objective.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(tasks)('$id has objectives that are not already met at the start', (lesson) => {
    // An objective satisfied by an empty sandbox is not teaching anything.
    const shell = createMintShell();
    const alreadyMet = lesson.terminal.objectives.filter((objective) =>
      objective.check({ line: '', shell, output: '' }),
    );
    expect(alreadyMet.map((objective) => objective.id)).toEqual([]);
  });
});

describe('quizzes', () => {
  const questions = LESSONS.flatMap((lesson) =>
    lesson.quiz.map((question) => ({ question, name: `${lesson.id}/${question.id}` })),
  );

  it.each(questions)('$name has an answer index inside its options', ({ question }) => {
    expect(question.answer).toBeLessThan(question.options.length);
  });

  it.each(questions)('$name has distinct options', ({ question }) => {
    expect(new Set(question.options).size).toBe(question.options.length);
  });
});

describe('metadata', () => {
  it.each(LESSONS)('$id has search metadata within length limits', (lesson) => {
    // Enforced by the schema too; asserted here so a failure names the lesson.
    expect(lesson.seo.description.length).toBeLessThanOrEqual(160);
    expect(lesson.seo.description.length).toBeGreaterThanOrEqual(50);
    expect(new Set(lesson.seo.keywords).size).toBe(lesson.seo.keywords.length);
  });

  it.each(LESSONS)('$id declares a realistic time estimate', (lesson) => {
    expect(lesson.estimatedMinutes).toBeGreaterThanOrEqual(3);
    expect(lesson.estimatedMinutes).toBeLessThanOrEqual(60);
  });

  it.each(LESSONS)('$id sends the learner to their real machine', (lesson) => {
    // Every lesson must end on the real thing. The sandbox is a rehearsal.
    expect(lesson.realMachineLab.length).toBeGreaterThan(40);
  });
});
