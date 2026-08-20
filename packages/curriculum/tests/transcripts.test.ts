import { createLabShell, stripAnsi } from '@linuxguide/vsh';
import { describe, expect, it } from 'vitest';

import course from '../src/courses/linux-basics/course';

/**
 * Terminal transcripts, replayed against the emulator.
 *
 * "Never write a terminal transcript from memory" is a rule in CLAUDE.md
 * because it has been broken three times, and each time a learner was taught
 * something they then had to unlearn. This gate makes the rule enforceable
 * rather than aspirational: every prompt line in a lesson is executed, and the
 * lines after it must be exactly what the sandbox printed.
 *
 * **Covers every lesson in the course.** It used to cover Chapter 6 onwards,
 * with three blockers listed here as the reason. Two were emulator bugs
 * wearing the costume of a test limitation — `ls` did not lay names out in
 * columns, so the hand-written listings in the early chapters looked wrong
 * against it — and fixing those left only the genuinely unreplayable lines,
 * which are skipped by name below rather than by chapter.
 */
const PROMPT = /^ash@linux-box:(\S*)\$ ?(.*)$/;

/**
 * Lines a transcript can show but a replay cannot check.
 *
 * Each is unreplayable for a stated reason, not because it is inconvenient:
 * `date` and `history` differ every run, `man` output is quoted in excerpts,
 * and a Tab-completion transcript shows the line *after* the key was pressed,
 * which is not a command anybody typed.
 */
const UNREPLAYABLE = /^(date|history|man |clear|apropos|whatis)|<Tab>|\[Tab\]|\.\.\.$/;

/**
 * Every chapter, numbered by array position.
 *
 * `chapter.number` is derived later and is undefined on the authored object,
 * which is the same rule the rest of this package follows: anything derivable
 * is never authored.
 */
const GUARDED = course.chapters.flatMap((chapter, index) =>
  chapter.lessons.map((lesson) => ({ lesson, number: index + 1 })),
);

describe('terminal transcripts', () => {
  it.each(GUARDED.map((entry) => [entry.lesson.slug, entry] as const))(
    '%s prints what the emulator actually prints',
    (_slug, { lesson, number }) => {
      /*
       * A fresh sandbox per lesson, with `practice` already made.
       *
       * Each lesson stages its own scene in an empty `practice` rather than
       * inheriting the clutter of the one before — that is the authoring
       * convention, and it is why an illustration stays small enough to read.
       * The gate therefore checks the thing that matters: given the starting
       * point the transcript states, is the output it shows the real one?
       *
       * `practice` itself is made in Chapter 4's first lesson, so that lesson
       * starts without it and everything afterwards starts with it.
       */
      const shell = createLabShell();
      const transcript = lesson.read
        .flatMap((block) => (block.type === 'terminal' ? block.lines : []))
        .join('\n');
      if (number >= 4 && !transcript.includes('$ mkdir practice')) {
        shell.execute('mkdir -p practice');
      }
      const mismatches: string[] = [];

      for (const block of lesson.read) {
        if (block.type !== 'terminal') continue;
        // A Tab-completion transcript shows the line *after* the key was
        // pressed, which is not a command anybody typed. The caption says so.
        if (block.caption !== undefined && /\bTab\b/.test(block.caption)) continue;
        const { lines } = block;

        for (let i = 0; i < lines.length; i += 1) {
          const match = PROMPT.exec(lines[i]!);
          if (!match) continue;
          const command = match[2]!.trim();
          if (command === '' || UNREPLAYABLE.test(command)) continue;

          /*
           * The prompt states where the learner is standing, so the replay
           * stands there too. Without this the shell simply carried its cwd
           * from one block to the next, and a lesson that opens a new scene
           * in a different directory was replayed in the wrong one — which
           * reads as a broken transcript when the transcript is fine.
           */
          const where = match[1]!.replace(/^~/, '/home/ash');
          // Only when it is somewhere else. An unconditional `cd` rewrites
          // $OLDPWD, which is exactly what the `cd -` lesson is about.
          if (where !== '' && shell.session.cwd !== where) shell.execute(`cd ${where}`);

          // Everything up to the next prompt is what the lesson claims.
          const claimed: string[] = [];
          for (let j = i + 1; j < lines.length && !PROMPT.test(lines[j]!); j += 1) {
            claimed.push(lines[j]!);
          }

          const result = shell.execute(command);
          const actual = (stripAnsi(result.stdout) + stripAnsi(result.stderr)).replace(/\n$/, '');

          // A file created during the lesson carries today's date, so an
          // `ls -l` of one can never match a fixed transcript. Only the
          // timestamp is normalised — every other column still has to be right.
          const undate = (text: string): string =>
            text.replace(/[A-Z][a-z]{2} [ \d]\d \d\d:\d\d/g, 'Mon DD HH:MM');

          const claimedText = claimed.join('\n').trimEnd();
          const actualText = actual === '' ? '' : actual.trimEnd();
          if (undate(claimedText) !== undate(actualText)) {
            mismatches.push(
              `  $ ${command}\n    lesson says: ${JSON.stringify(claimedText)}\n` +
                `    sandbox says: ${JSON.stringify(actualText)}`,
            );
          }
        }
      }

      expect(mismatches.join('\n'), 'transcript does not match the emulator').toBe('');
    },
  );
});
