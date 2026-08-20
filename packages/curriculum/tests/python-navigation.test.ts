/**
 * The progression rules for the Python course.
 *
 * The sibling of `navigation.test.ts`, and it exists for the same reason: these
 * rules decide what a learner can reach, they are easy to get subtly wrong, and
 * a component that reimplemented them would drift from the sidebar within a
 * week.
 */

import { describe, expect, it } from 'vitest';
import { PYTHON_CHAPTERS } from '../src/courses/python-from-zero';
import {
  buildPythonOutline,
  nextPythonThing,
  pythonLessonNode,
  pythonLessonPath,
  pythonTestPath,
  type PythonProgressLookup,
} from '../src/python-navigation';

const CHAPTER = PYTHON_CHAPTERS[0]!;
const LESSONS = CHAPTER.lessons;

/** A learner who has finished exactly these lessons, and passed these tests. */
function learner(done: string[] = [], passed: string[] = []): PythonProgressLookup {
  const lessons = new Set(done.map((slug) => pythonLessonPath(CHAPTER.slug, slug)));
  const tests = new Set(passed.map((slug) => pythonTestPath(slug)));
  return {
    isLessonComplete: (path) => lessons.has(path),
    isTestPassed: (path) => tests.has(path),
  };
}

describe('paths', () => {
  it('builds a lesson path from its parents', () => {
    expect(pythonLessonPath('your-first-program', 'what-a-program-is')).toBe(
      'python-from-zero/your-first-program/what-a-program-is',
    );
  });

  it('puts the test under the chapter, on its own path', () => {
    // Keyed by the test's own path, never the chapter's. Recording against the
    // chapter path writes to a key nothing reads, so passing unlocks nothing.
    expect(pythonTestPath('your-first-program')).toBe('python-from-zero/your-first-program/test');
    expect(pythonTestPath('your-first-program')).not.toBe('python-from-zero/your-first-program');
  });

  it('gives every lesson in the course a distinct path', () => {
    const paths = PYTHON_CHAPTERS.flatMap((chapter) =>
      chapter.lessons.map((lesson) => pythonLessonPath(chapter.slug, lesson.slug)),
    );
    expect(new Set(paths).size).toBe(paths.length);
  });
});

describe('a learner who has done nothing', () => {
  const outline = buildPythonOutline(learner());

  it('opens the first lesson', () => {
    expect(outline[0]?.lessons[0]?.status).toBe('available');
  });

  it('locks every lesson after it', () => {
    for (const node of outline[0]!.lessons.slice(1)) {
      expect(node.status).toBe('locked');
    }
  });

  it('names the lesson that stands in the way, rather than a number', () => {
    expect(outline[0]?.lessons[1]?.lockedReason).toBe(
      `Finish "${LESSONS[0]!.title}" to open this.`,
    );
  });

  it('locks the chapter test', () => {
    expect(outline[0]?.test.status).toBe('locked');
    expect(outline[0]?.test.lockedReason).toBe(
      'Finish every lesson in this chapter to open the test.',
    );
  });

  it('points at the first lesson as the next thing', () => {
    expect(nextPythonThing(learner())?.label).toBe(LESSONS[0]!.title);
  });
});

describe('lessons unlock one at a time', () => {
  it('opens only the next one, never the one after', () => {
    const outline = buildPythonOutline(learner([LESSONS[0]!.slug]));
    expect(outline[0]?.lessons[0]?.status).toBe('complete');
    expect(outline[0]?.lessons[1]?.status).toBe('available');
    expect(outline[0]?.lessons[2]?.status).toBe('locked');
  });

  it('does not open a later lesson when an earlier one was skipped', () => {
    /*
     * Completing lesson 3 without lesson 2 should not open lesson 4. Storage is
     * editable by anyone who opens dev tools, so the rule has to hold on the
     * data rather than trust the order things were recorded in.
     */
    const outline = buildPythonOutline(learner([LESSONS[0]!.slug, LESSONS[2]!.slug]));
    expect(outline[0]?.lessons[1]?.status).toBe('available');
    expect(outline[0]?.lessons[3]?.status).toBe('locked');
  });

  it('walks the whole chapter one lesson at a time', () => {
    const done: string[] = [];
    for (const lesson of LESSONS) {
      const node = pythonLessonNode(learner(done), CHAPTER.slug, lesson.slug);
      expect(node?.status, `${lesson.slug} should be open at this point`).toBe('available');
      done.push(lesson.slug);
    }
  });
});

describe('the chapter test', () => {
  const everyLesson = LESSONS.map((lesson) => lesson.slug);

  it('opens once every lesson is finished', () => {
    const outline = buildPythonOutline(learner(everyLesson));
    expect(outline[0]?.test.status).toBe('available');
    expect(outline[0]?.test.lockedReason).toBeUndefined();
  });

  it('stays locked while one lesson is outstanding', () => {
    const outline = buildPythonOutline(learner(everyLesson.slice(0, -1)));
    expect(outline[0]?.test.status).toBe('locked');
  });

  it('is the next thing once the lessons are done', () => {
    expect(nextPythonThing(learner(everyLesson))?.href).toBe(
      '/learning/python-from-zero/your-first-program/test',
    );
  });

  it('reads as complete once passed, and opens what comes next', () => {
    const lookup = learner(everyLesson, [CHAPTER.slug]);
    const outline = buildPythonOutline(lookup);
    expect(outline[0]?.test.status).toBe('complete');
    expect(outline[0]?.status).toBe('complete');

    /*
     * Passing the first chapter's test is what opens the second chapter, and
     * this used to assert the opposite: only one chapter was written, so the
     * test recorded that the course simply ended. That made it a test of how
     * much content existed rather than of the rule.
     */
    expect(outline[1]?.lessons[0]?.status).toBe('available');
    expect(nextPythonThing(lookup)?.href).toBe(`/learning/${outline[1]?.lessons[0]?.path ?? ''}`);
  });
});

describe('chapter status', () => {
  it('is in-progress once any lesson is done', () => {
    expect(buildPythonOutline(learner([LESSONS[0]!.slug]))[0]?.status).toBe('in-progress');
  });

  it('counts the lessons finished', () => {
    const outline = buildPythonOutline(learner([LESSONS[0]!.slug, LESSONS[1]!.slug]));
    expect(outline[0]?.lessonsComplete).toBe(2);
  });
});

describe('every locked thing says why', () => {
  it('gives a reason in plain words, never a bare lock', () => {
    for (const chapter of buildPythonOutline(learner())) {
      for (const lesson of chapter.lessons) {
        if (lesson.status !== 'locked') continue;
        expect(lesson.lockedReason, `${lesson.lesson.slug} is locked with no reason`).toBeTruthy();
        expect(lesson.lockedReason).not.toMatch(/undefined|null/);
      }
      if (chapter.test.status === 'locked') expect(chapter.test.lockedReason).toBeTruthy();
    }
  });

  /*
   * Names the thing, never its position.
   *
   * `buildPythonOutline` says this in a comment on the lesson branch and used
   * to break it two branches above, telling a locked chapter to "Pass the
   * Chapter 1 test first." Someone reading a sidebar of titles has to count
   * rows to find out which chapter that is, and the number is the one thing
   * already on the screen beside what they cannot open.
   *
   * A rule that lives only in a comment gets broken in the same file, so it
   * lives here now.
   */
  it('never identifies a chapter or a lesson by its number', () => {
    const reasons = buildPythonOutline(learner()).flatMap((chapter) => [
      chapter.lockedReason,
      chapter.test.lockedReason,
      ...chapter.lessons.map((lesson) => lesson.lockedReason),
    ]);

    for (const reason of reasons) {
      if (reason === undefined) continue;
      expect(reason, `"${reason}" points at a position rather than a title`).not.toMatch(
        /\b(chapter|lesson)\s+\d/i,
      );
    }
  });

  /*
   * The wording matches the other two courses. "to open this" says what
   * passing the thing achieves; "first" only says that an order exists, which
   * the learner could already see.
   */
  it('says what unlocking achieves', () => {
    const reasons = buildPythonOutline(learner())
      .flatMap((chapter) => [
        chapter.lockedReason,
        chapter.test.lockedReason,
        ...chapter.lessons.map((lesson) => lesson.lockedReason),
      ])
      .filter((reason): reason is string => reason !== undefined);

    expect(reasons.length).toBeGreaterThan(0);
    for (const reason of reasons) {
      expect(reason, `"${reason}" does not say what opens`).toMatch(/to open (this|the test)\./);
    }
  });
});
