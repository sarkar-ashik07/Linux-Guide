/**
 * The sandbox filesystem, which Chapter 9 and every project depend on.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { createLabSession, initPython, type Session } from '../src/index';

let session: Session;

beforeAll(async () => {
  await initPython();
  session = createLabSession();
}, 60_000);

describe('what Chapter 9 needs', () => {
  it('writes and reads back with `with`', async () => {
    const result = await session.run(
      [
        'with open("notes.txt", "w") as f:',
        '    f.write("first\\n")',
        'with open("notes.txt") as f:',
        '    print(repr(f.read()))',
      ].join('\n'),
    );
    expect(result.stdout).toBe("'first\\n'\n");
  });

  it('appends rather than replacing', async () => {
    await session.run('open("log.txt", "w").write("one\\n")');
    await session.run('open("log.txt", "a").write("two\\n")');
    expect(session.files.read('log.txt')).toBe('one\ntwo\n');
  });

  it('truncates on write mode, which is why Chapter 9 lesson 2 is heavy', async () => {
    await session.run('open("gone.txt", "w").write("original")');
    await session.run('open("gone.txt", "w").write("replaced")');
    expect(session.files.read('gone.txt')).toBe('replaced');
  });

  it('supports pathlib, including a directory that does not exist yet', async () => {
    const result = await session.run(
      [
        'from pathlib import Path',
        'p = Path("data") / "sub"',
        'p.mkdir(parents=True, exist_ok=True)',
        '(p / "x.txt").write_text("hello")',
        'print((p / "x.txt").read_text(), Path("nope.txt").exists())',
      ].join('\n'),
    );
    expect(result.stdout).toBe('hello False\n');
  });

  it('reads a CSV field that contains a comma', async () => {
    const result = await session.run(
      [
        'import csv',
        'with open("e.csv", "w", newline="") as f:',
        '    csv.writer(f).writerow(["coffee, large", "3.50"])',
        'with open("e.csv", newline="") as f:',
        '    print(next(csv.reader(f)))',
      ].join('\n'),
    );
    expect(result.stdout).toBe("['coffee, large', '3.50']\n");
  });

  it('round-trips JSON, which is what Project 2 stores', async () => {
    const result = await session.run(
      [
        'import json',
        'with open("d.json", "w") as f:',
        '    json.dump({"expenses": [{"name": "coffee", "cost": 3.5}]}, f)',
        'print(json.load(open("d.json")))',
      ].join('\n'),
    );
    expect(result.stdout).toBe("{'expenses': [{'name': 'coffee', 'cost': 3.5}]}\n");
  });

  it('raises FileNotFoundError for a missing file', async () => {
    const result = await session.run('open("missing.json")');
    expect(result.error?.type).toBe('FileNotFoundError');
  });
});

describe('the filesystem a check sees', () => {
  it('reads a file the lesson wrote', async () => {
    await session.run('open("seen.txt", "w").write("by python")');
    expect(session.files.read('seen.txt')).toBe('by python');
    expect(session.files.exists('seen.txt')).toBe(true);
  });

  it('writes a file the lesson can read', async () => {
    session.files.write('given.txt', 'by the harness');
    const result = await session.run('print(open("given.txt").read())');
    expect(result.stdout).toBe('by the harness\n');
  });

  it('lists what is there, sorted, without dot entries', () => {
    const fresh = createLabSession();
    fresh.files.write('b.txt', '');
    fresh.files.write('a.txt', '');
    expect(fresh.files.list()).toEqual(['a.txt', 'b.txt']);
    fresh.close();
  });

  it('removes a file', () => {
    session.files.write('temp.txt', 'x');
    session.files.remove('temp.txt');
    expect(session.files.exists('temp.txt')).toBe(false);
  });

  it('says a missing file is missing rather than throwing', () => {
    expect(session.files.exists('never-written.txt')).toBe(false);
  });
});

describe('Chapter 11 writes a module and imports it', () => {
  it('imports a module the learner just wrote', async () => {
    const fresh = createLabSession();
    const result = await fresh.run(
      [
        'from pathlib import Path',
        'Path("helper.py").write_text("def greet(n):\\n    return f\\"hi {n}\\"\\n")',
        'import helper',
        'print(helper.greet("Sam"))',
      ].join('\n'),
    );
    expect(result.stdout).toBe('hi Sam\n');
    fresh.close();
  });

  it('picks up an edited module after reset, not the cached one', async () => {
    const fresh = createLabSession();
    await fresh.run('from pathlib import Path\nPath("m.py").write_text("VALUE = 1\\n")\nimport m');
    await fresh.run('from pathlib import Path\nPath("m.py").write_text("VALUE = 2\\n")');

    fresh.reset();
    const result = await fresh.run('import m\nprint(m.VALUE)');
    expect(result.stdout).toBe('2\n');
    fresh.close();
  });
});
