/**
 * Where this sandbox differs from CPython on a learner's own machine.
 *
 * This is the `vpy` answer to `tests/honesty.test.ts` in `vsh`. That file fails
 * the build when a command documents a flag it would refuse. This one fails the
 * build when a **known** divergence changes, or when something the course
 * depends on stops working.
 *
 * Every case here is disclosed in `docs/curriculum/python/engine.md` section 4.
 * A test that starts failing means one of two things, and both need a person:
 *
 * - A divergence went away. Delete the test and the disclosure with it.
 * - A new one appeared. Write it down before shipping another lesson.
 *
 * Nothing here is a bug to be fixed in this package. They are facts about
 * running CPython in WebAssembly, and the course's answer to all of them is to
 * say so on the page rather than paper over it.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { createLabSession, initPython, type Session } from '../src/index';

let session: Session;

beforeAll(async () => {
  await initPython();
  session = createLabSession();
}, 60_000);

describe('known divergences — disclosed, not fixed', () => {
  it('numbers errno the Emscripten way, not the Linux way', async () => {
    // Linux CPython reports ENOENT as 2. This build reports 44.
    // Chapter 9 lesson 1 carries a note the first time a learner sees one.
    const result = await session.run('import errno\nprint(errno.ENOENT)');
    expect(result.stdout).toBe('44\n');
  });

  it('keeps the FileNotFoundError message identical apart from the number', async () => {
    const result = await session.run('open("missing.json")');
    expect(result.error?.message).toBe("[Errno 44] No such file or directory: 'missing.json'");
    // The part the course actually teaches is the class name and the sentence.
    expect(result.error?.type).toBe('FileNotFoundError');
    expect(result.error?.message).toContain('No such file or directory');
  });

  it('cannot start a thread, so Chapter 18 lesson 4 is a reading lesson', async () => {
    const result = await session.run(
      ['import threading', 'def job():', '    pass', 'threading.Thread(target=job).start()'].join(
        '\n',
      ),
    );
    expect(result.error?.type).toBe('RuntimeError');
    expect(result.error?.message).toBe("can't start new thread");
  });

  it('imports threading successfully, which is why the lesson must explain', async () => {
    // The import works and only starting fails. A learner who is told
    // "threads are unavailable" would reasonably expect the import to fail.
    const result = await session.run('import threading\nprint("imported")');
    expect(result.error).toBeNull();
    expect(result.stdout).toBe('imported\n');
  });

  it('cannot start a process, so Chapter 18 lesson 5 is a reading lesson', async () => {
    const result = await session.run(
      'import multiprocessing as mp\nwith mp.Pool(2) as pool:\n    pool.map(abs, [1])',
    );
    expect(result.error).not.toBeNull();
  });
});

describe('what the course depends on, and must not regress', () => {
  it('runs asyncio concurrently, which keeps Chapter 18 lessons 2 and 3 live', async () => {
    const result = await session.run(
      [
        'import asyncio, time',
        'async def work(name):',
        '    await asyncio.sleep(0.3)',
        '    return name',
        'start = time.time()',
        'done = await asyncio.gather(work("a"), work("b"), work("c"))',
        'elapsed = time.time() - start',
        'print(done)',
        'print("concurrent" if elapsed < 0.6 else "serial")',
      ].join('\n'),
    );
    expect(result.error).toBeNull();
    expect(result.stdout).toBe("['a', 'b', 'c']\nconcurrent\n");
  });

  it('accepts await at the top level, with no function around it', async () => {
    const result = await session.run('import asyncio\nawait asyncio.sleep(0)\nprint("ok")');
    expect(result.error).toBeNull();
    expect(result.stdout).toBe('ok\n');
  });

  it('has every standard library module Chapter 14 teaches', async () => {
    const modules = [
      'argparse',
      'collections',
      'csv',
      'dataclasses',
      'datetime',
      'functools',
      'itertools',
      'json',
      'logging',
      'pathlib',
      're',
      'sqlite3',
      'typing',
      'unittest',
    ];
    const result = await session.run(`import ${modules.join(', ')}\nprint("all present")`);
    expect(result.error).toBeNull();
    expect(result.stdout).toBe('all present\n');
  });

  it('is the CPython the course claims it is', async () => {
    const result = await session.run('import sys\nprint(sys.version_info[:2])');
    expect(result.stdout).toBe('(3, 14)\n');
  });
});

describe('stopping a running program', () => {
  it('raises KeyboardInterrupt rather than reporting a mistake', async () => {
    const fresh = createLabSession();
    // Requesting the stop before the run is what a single-threaded host can
    // do. In the browser the same byte is written from the main thread while
    // the worker is mid-loop, which is the case Chapter 6 lesson 3 needs.
    fresh.interrupt();
    const result = await fresh.run('n = 0\nwhile True:\n    n = n + 1');
    expect(result.interrupted).toBe(true);
    expect(result.error).toBeNull();
    fresh.close();
  });

  it('leaves the session usable afterwards', async () => {
    const fresh = createLabSession();
    fresh.interrupt();
    await fresh.run('while True:\n    pass');
    const result = await fresh.run('print(1 + 1)');
    expect(result.stdout).toBe('2\n');
    fresh.close();
  });

  it('does not carry one stop into the next run', async () => {
    const fresh = createLabSession();
    fresh.interrupt();
    await fresh.run('while True:\n    pass');
    const result = await fresh.run('total = 0\nfor i in range(1000):\n    total += i');
    expect(result.interrupted).toBe(false);
    expect(fresh.globals().total).toBe(499_500);
    fresh.close();
  });
});
