/**
 * The line tracer, which is what makes a loop teachable.
 *
 * The rows asserted here are the ones `docs/curriculum/python/teaching-model.md`
 * prints as its worked example. If this suite and that document ever disagree,
 * the document is wrong — it was corrected once already, for exactly the
 * off-by-one this file guards.
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { TRACE_ROW_LIMIT, createLabSession, initPython, type Session } from '../src/index';

let session: Session;

beforeAll(async () => {
  await initPython();
  session = createLabSession();
}, 60_000);

describe('tracing a loop', () => {
  const snippet = 'total = 0\nfor n in [2, 4, 6]:\n    total = total + n';

  it('produces the rows the teaching model documents', async () => {
    expect(await session.trace(snippet)).toEqual([
      { line: 1, state: {} },
      { line: 2, state: { total: '0' } },
      { line: 3, state: { total: '0', n: '2' } },
      { line: 2, state: { total: '2', n: '2' } },
      { line: 3, state: { total: '2', n: '4' } },
      { line: 2, state: { total: '6', n: '4' } },
      { line: 3, state: { total: '6', n: '6' } },
      { line: 2, state: { total: '12', n: '6' } },
    ]);
  });

  it('shows the state before the line runs, not after', async () => {
    const rows = await session.trace(snippet);
    // Row one is line 1 with nothing defined. If state were captured after the
    // line, `total` would already be 0 here and every note would be off by one.
    expect(rows[0]).toEqual({ line: 1, state: {} });
    // The last row carries the finished total, still labelled with the `for`.
    expect(rows.at(-1)).toEqual({ line: 2, state: { total: '12', n: '6' } });
  });

  it('snapshots each row rather than sharing one live frame', async () => {
    const rows = await session.trace(snippet);
    const distinct = new Set(rows.map((row) => JSON.stringify(row.state)));
    expect(distinct.size).toBe(rows.length);
  });
});

describe('tracing other shapes', () => {
  it('steps into a function the learner wrote', async () => {
    const rows = await session.trace(
      'def double(n):\n    result = n * 2\n    return result\n\nx = double(5)',
    );
    expect(rows).toEqual([
      { line: 1, state: {} },
      { line: 5, state: { double: expect.stringContaining('<function double') } },
      { line: 2, state: { n: '5' } },
      { line: 3, state: { n: '5', result: '10' } },
    ]);
  });

  it('does not step into the standard library', async () => {
    const rows = await session.trace('print("hi")');
    expect(rows).toHaveLength(1);
  });

  it('reports values as Python reprs, so a string looks like a string', async () => {
    // Three lines, because the state on a row is what was true before that row
    // ran. A two-line snippet would never show the second name at all.
    const rows = await session.trace('name = "Sam"\nage = 12\nready = True');
    expect(rows.at(-1)?.state).toEqual({ name: "'Sam'", age: '12' });
  });

  it('never shows a name on the row that creates it', async () => {
    const rows = await session.trace('name = "Sam"\nage = 12');
    expect(rows).toEqual([
      { line: 1, state: {} },
      { line: 2, state: { name: "'Sam'" } },
    ]);
  });
});

describe('tracing what it should refuse', () => {
  it('refuses a snippet that traces past the row limit', async () => {
    await expect(session.trace('for i in range(500):\n    pass')).rejects.toThrow(
      `more than ${TRACE_ROW_LIMIT} rows`,
    );
  });

  it('refuses a snippet that fails, rather than returning half a trace', async () => {
    await expect(session.trace('x = 1\ny = 1 / 0')).rejects.toThrow('ZeroDivisionError');
  });

  it('refuses a snippet that will not compile', async () => {
    await expect(session.trace('if True\n    pass')).rejects.toThrow('SyntaxError');
  });

  it('stops an endless loop at the limit instead of hanging', async () => {
    await expect(session.trace('while True:\n    pass')).rejects.toThrow('unreadable');
  });
});

describe('tracing leaves nothing behind', () => {
  it('does not define traced names in the session', async () => {
    const fresh = createLabSession();
    await fresh.run('kept = 1');
    await fresh.trace('traced = 2');
    expect(fresh.globals()).toEqual({ kept: 1 });
    fresh.close();
  });
});
