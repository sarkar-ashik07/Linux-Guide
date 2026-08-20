/**
 * What a session does with a submission.
 *
 * Every expected string here was produced by running the code, not written
 * from memory. That is the transcript rule from CLAUDE.md, and this suite is
 * where the course's own examples are held to it.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { createLabSession, initPython, isPythonReady, type Session } from '../src/index';

let session: Session;

beforeAll(async () => {
  await initPython();
  session = createLabSession();
}, 60_000);

describe('loading', () => {
  it('is ready once initPython has resolved', () => {
    expect(isPythonReady()).toBe(true);
  });

  it('shares one load across overlapping callers', async () => {
    await Promise.all([initPython(), initPython(), initPython()]);
    expect(isPythonReady()).toBe(true);
  });
});

describe('running code', () => {
  it('captures what print wrote, with its newline', async () => {
    const result = await session.run('print("hello")');
    expect(result.stdout).toBe('hello\n');
    expect(result.stderr).toBe('');
    expect(result.error).toBeNull();
  });

  it('keeps separate prints on separate lines', async () => {
    const result = await session.run('print("one")\nprint("two")');
    expect(result.stdout).toBe('one\ntwo\n');
  });

  it('honours end= without inventing a newline', async () => {
    const result = await session.run('print("a", end="")\nprint("b")');
    expect(result.stdout).toBe('ab\n');
  });

  it('remembers names between runs in one session', async () => {
    await session.run('carried = 41');
    const result = await session.run('print(carried + 1)');
    expect(result.stdout).toBe('42\n');
  });
});

describe('the arithmetic Chapter 1 lesson 4 promises', () => {
  it('divides into a float, digits and all', async () => {
    const result = await session.run('print(10 / 3)');
    expect(result.stdout).toBe('3.3333333333333335\n');
  });

  it('adds floats the way the roadmap says it does', async () => {
    const result = await session.run('print(0.1 + 0.2)');
    expect(result.stdout).toBe('0.30000000000000004\n');
  });

  it('floor-divides and takes a remainder', async () => {
    const result = await session.run('print(10 // 3, 10 % 3, 2 ** 10)');
    expect(result.stdout).toBe('3 1 1024\n');
  });
});

describe('when code fails', () => {
  it('resolves rather than rejecting', async () => {
    const result = await session.run('int("abc")');
    expect(result.error?.type).toBe('ValueError');
  });

  it('reports the TypeError Chapter 2 lesson 5 is built on', async () => {
    const result = await session.run('age = "12"\nprint(age + 1)');
    expect(result.error?.type).toBe('TypeError');
    expect(result.error?.message).toBe('can only concatenate str (not "int") to str');
  });

  it('points at the line in the learner code that raised', async () => {
    const result = await session.run('a = 1\nb = 2\nc = 1 / 0');
    expect(result.error?.type).toBe('ZeroDivisionError');
    expect(result.error?.line).toBe(3);
  });

  it('reports a SyntaxError with its line, and runs nothing', async () => {
    const result = await session.run('print("fine")\nif True\n    pass');
    expect(result.error?.type).toBe('SyntaxError');
    expect(result.error?.line).toBe(2);
    expect(result.stdout).toBe('');
  });

  it('writes the traceback to stderr, never to stdout', async () => {
    const result = await session.run('print("before")\nraise ValueError("boom")');
    expect(result.stdout).toBe('before\n');
    expect(result.stderr).toContain('ValueError: boom');
    expect(result.stderr).toContain('Traceback (most recent call last):');
  });

  it('leaves the harness out of the traceback', async () => {
    const result = await session.run('def f():\n    return 1 / 0\n\nf()');
    expect(result.error?.traceback).toContain('<lesson>');
    expect(result.error?.traceback).not.toContain('_vpy_run');
    expect(result.error?.traceback).not.toContain('_vpy_describe');
  });

  it('names the line inside a function, for Chapter 10 lesson 1', async () => {
    const result = await session.run('def f():\n    return 1 / 0\n\nf()');
    expect(result.error?.line).toBe(2);
  });
});

describe('input', () => {
  it('reads the answers it was given, in order', async () => {
    const result = await session.run(
      'name = input("Name: ")\nage = input("Age: ")\nprint(name, age)',
      ['Sam', '12'],
    );
    expect(result.stdout).toContain('Sam 12');
    expect(result.error).toBeNull();
  });

  it('always hands back text, which is the whole of Chapter 2 lesson 5', async () => {
    const result = await session.run('age = input()\nprint(type(age).__name__)', ['12']);
    expect(result.stdout).toBe('str\n');
  });

  it('raises EOFError when the answers run out', async () => {
    const result = await session.run('input()\ninput()', ['only one']);
    expect(result.error?.type).toBe('EOFError');
  });

  it('does not leak answers into the next run', async () => {
    await session.run('input()', ['first']);
    const result = await session.run('input()');
    expect(result.error?.type).toBe('EOFError');
  });

  /*
   * The prompt is written with no newline after it, and that used to be enough
   * to lose it. CPython kept the partial line in its buffer, nothing flushed
   * at end of run, and the text surfaced inside whichever *later* snippet next
   * ended a line. Chapter 2 lesson 5 is built entirely on `input()`, so every
   * one of these is an output the course commits to on screen.
   */
  it('reports a prompt that no newline ever followed', async () => {
    const result = await session.run('name = input("Name: ")', ['Sam']);
    expect(result.stdout).toBe('Name: ');
  });

  it('keeps the prompt on the same line as what follows it', async () => {
    const result = await session.run('name = input("Name: ")\nprint(name)', ['Sam']);
    expect(result.stdout).toBe('Name: Sam\n');
  });

  it('reports the prompt of a run that then failed', async () => {
    const result = await session.run('age = input("Age: ")\nprint(age + 1)', ['12']);
    expect(result.stdout).toBe('Age: ');
    expect(result.error?.type).toBe('TypeError');
  });

  it('does not leak an unfinished line into the next run', async () => {
    await session.run('input("Leftover: ")', ['x']);
    const result = await session.run('print("clean")');
    expect(result.stdout).toBe('clean\n');
  });

  it('does not repeat output when the snippet flushes for itself', async () => {
    const result = await session.run(
      'import sys\nname = input("Name: ")\nsys.stdout.flush()\nprint(name)',
      ['Sam'],
    );
    expect(result.stdout).toBe('Name: Sam\n');
  });
});

describe('reading the learner namespace', () => {
  it('brings numbers back as numbers', async () => {
    const fresh = createLabSession();
    await fresh.run('total = 15');
    expect(fresh.globals().total).toBe(15);
    fresh.close();
  });

  it('keeps a string of digits a string', async () => {
    const fresh = createLabSession();
    await fresh.run('age = "12"');
    expect(fresh.globals().age).toBe('12');
    expect(fresh.globals().age).not.toBe(12);
    fresh.close();
  });

  it('carries lists and dicts through whole', async () => {
    const fresh = createLabSession();
    await fresh.run('prices = [4, 9, 2]\nperson = {"name": "Sam", "age": 12}');
    expect(fresh.globals().prices).toEqual([4, 9, 2]);
    expect(fresh.globals().person).toEqual({ name: 'Sam', age: 12 });
    fresh.close();
  });

  it('describes a function rather than dropping it', async () => {
    const fresh = createLabSession();
    await fresh.run('def greet():\n    return 1');
    const greet = fresh.globals().greet;
    expect(greet).toMatchObject({ pyType: 'function' });
    fresh.close();
  });

  it('leaves imported modules out', async () => {
    const fresh = createLabSession();
    await fresh.run('import json\nx = 1');
    expect(Object.keys(fresh.globals())).toEqual(['x']);
    fresh.close();
  });
});

describe('sessions are separate', () => {
  it('does not share names', async () => {
    const one = createLabSession();
    const two = createLabSession();
    await one.run('secret = 1');
    const result = await two.run('print(secret)');
    expect(result.error?.type).toBe('NameError');
    one.close();
    two.close();
  });

  it('does not share files', async () => {
    const one = createLabSession();
    const two = createLabSession();
    await one.run('open("notes.txt", "w").write("mine")');
    expect(two.files.exists('notes.txt')).toBe(false);
    one.close();
    two.close();
  });

  it('refuses to run after being closed', async () => {
    const doomed = createLabSession();
    doomed.close();
    await expect(doomed.run('1')).rejects.toThrow('closed');
  });

  it('closing twice is not an error', () => {
    const doomed = createLabSession();
    doomed.close();
    expect(() => doomed.close()).not.toThrow();
  });
});
