/**
 * The one asynchronous step, and what happens if it is skipped.
 *
 * This file is on its own because it asserts on the state of the module before
 * `initVsql` has ever been called, and vitest gives each file its own module
 * registry. Putting it beside anything that initialises would make it pass for
 * the wrong reason.
 */

import { describe, expect, it } from 'vitest';
import { createLabDatabase, createScratchDatabase, initVsql, isVsqlReady } from '../src/index';

describe('before initVsql', () => {
  it('reports that it is not ready', () => {
    expect(isVsqlReady()).toBe(false);
  });

  it('refuses to build a database, and says what to do about it', () => {
    // The message has to name the fix. A developer who hits this has almost
    // always forgotten a single `await` at start-up.
    expect(() => createLabDatabase()).toThrow(/call `await initVsql\(\)` once at start-up/i);
  });

  it('refuses a scratch database for the same reason', () => {
    expect(() => createScratchDatabase()).toThrow(/not ready/i);
  });
});

describe('initVsql', () => {
  it('is idempotent, and hands back the same promise every time', async () => {
    const first = initVsql();
    const second = initVsql();
    expect(second).toBe(first);
    await Promise.all([first, second, initVsql()]);
    expect(isVsqlReady()).toBe(true);
  });

  it('makes every later call synchronous', async () => {
    await initVsql();
    const db = createLabDatabase();
    // No await anywhere below this line, which is the whole contract.
    const result = db.exec('SELECT count(*) FROM customers');
    expect(result.rows).toEqual([[400]]);
    db.close();
  });
});
