import type { TestItem } from '@linuxguide/curriculum';
import { describe, expect, it } from 'vitest';
import { isAnswered, isCorrect } from '../../src/lib/test/answers';

const quiz: TestItem = {
  kind: 'quiz',
  id: 'q',
  question: 'q?',
  options: ['right', 'wrong', 'also wrong'],
  answer: 0,
  explain: 'because',
};

const command: TestItem = {
  kind: 'command',
  id: 'c',
  prompt: 'print the working directory',
  answer: 'pwd',
  accept: ['^pwd$'],
  reject: ['ls'],
  explain: 'because',
};

describe('isAnswered', () => {
  it('counts option zero as an answer', () => {
    // The trap: `0` is falsy, so a truthiness check would leave a learner who
    // picked the first option unable to press Next.
    expect(isAnswered(0)).toBe(true);
  });

  it('counts any other option index', () => {
    expect(isAnswered(2)).toBe(true);
  });

  it('counts typed text', () => {
    expect(isAnswered('pwd')).toBe(true);
    // Wrong, but still an answer — Next is gated on answering, not on correctness.
    expect(isAnswered('nonsense')).toBe(true);
  });

  it('does not count nothing, or only whitespace', () => {
    expect(isAnswered(undefined)).toBe(false);
    expect(isAnswered('')).toBe(false);
    expect(isAnswered('   ')).toBe(false);
  });
});

describe('isCorrect', () => {
  it('marks the right option correct', () => {
    expect(isCorrect(quiz, 0)).toBe(true);
    expect(isCorrect(quiz, 1)).toBe(false);
  });

  it('marks a matching command correct, whitespace and all', () => {
    expect(isCorrect(command, 'pwd')).toBe(true);
    expect(isCorrect(command, '  pwd  ')).toBe(true);
    expect(isCorrect(command, 'ls')).toBe(false);
  });

  it('treats an unanswered item as wrong', () => {
    expect(isCorrect(quiz, undefined)).toBe(false);
    expect(isCorrect(command, '   ')).toBe(false);
  });
});
