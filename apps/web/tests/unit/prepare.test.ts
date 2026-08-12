import { ALL_CHAPTERS, type TestItem } from '@linuxguide/curriculum';
import { describe, expect, it } from 'vitest';
import { prepareTest, shuffle } from '../../src/lib/test/prepare';

function quiz(id: string, answer: number): TestItem {
  return {
    kind: 'quiz',
    id,
    question: `${id}?`,
    options: ['w', 'x', 'y', 'z'],
    answer,
    explain: 'because',
  };
}

describe('shuffle', () => {
  it('keeps every item', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    expect([...shuffle(input, 3)].sort((a, b) => a - b)).toEqual(input);
  });

  it('is stable for the same seed', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    expect(shuffle(input, 7)).toEqual(shuffle(input, 7));
  });

  it('differs between seeds', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(shuffle(input, 1)).not.toEqual(shuffle(input, 2));
  });
});

describe('prepareTest', () => {
  it('keeps the correct option correct after shuffling', () => {
    /*
     * The test that matters. If `answer` did not follow its option, every
     * correct answer would be marked wrong and the learner would be locked out
     * of the next chapter with no explanation.
     */
    const items = [quiz('a', 0), quiz('b', 1), quiz('c', 2), quiz('d', 3)];

    for (let seed = 0; seed < 50; seed += 1) {
      for (const prepared of prepareTest(items, seed)) {
        if (prepared.kind !== 'quiz') continue;
        const original = items.find((item) => item.id === prepared.id);
        if (original?.kind !== 'quiz') throw new Error('missing original');

        expect(prepared.options[prepared.answer], `seed ${seed}, item ${prepared.id}`).toBe(
          original.options[original.answer],
        );
      }
    }
  });

  it('leaves typed-command items untouched', () => {
    const command: TestItem = {
      kind: 'command',
      id: 'cmd',
      prompt: 'type it',
      answer: 'pwd',
      accept: ['^pwd$'],
      reject: ['ls'],
      explain: 'because',
    };
    expect(prepareTest([command], 5)).toEqual([command]);
  });

  it('does not leave every answer in the same position', () => {
    // The actual exploit being defended against: passing a 100% gate by
    // clicking the first option on every question.
    const items = Array.from({ length: 12 }, (_, index) => quiz(`q${index}`, 0));

    const positions = prepareTest(items, 1).flatMap((item) =>
      item.kind === 'quiz' ? [item.answer] : [],
    );
    expect(new Set(positions).size).toBeGreaterThan(1);
  });

  it('keeps every real chapter test solvable after preparation', () => {
    for (const chapter of ALL_CHAPTERS) {
      for (let seed = 0; seed < 10; seed += 1) {
        const prepared = prepareTest(chapter.test.items, seed);
        expect(prepared).toHaveLength(chapter.test.items.length);

        for (const item of prepared) {
          if (item.kind !== 'quiz') continue;
          const original = chapter.test.items.find((candidate) => candidate.id === item.id);
          if (original?.kind !== 'quiz') throw new Error('missing original');
          expect(item.options[item.answer]).toBe(original.options[original.answer]);
        }
      }
    }
  });
});
