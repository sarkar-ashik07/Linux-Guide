/**
 * The fixture is the same everywhere, or the course cannot print a result.
 *
 * `vsh` fixtures carry fixed timestamps for this reason and the argument is
 * unchanged here: a lesson that shows a result table has made a promise about
 * what the learner will see. Three things have to hold for that promise to be
 * keepable — the generator repeats itself, the checked-in file is what the
 * generator currently produces, and loading it twice gives the same database.
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { generateFixtureSql, renderModule } from '../scripts/generate-fixture';
import { FIXTURE_SQL } from '../src/fixtures/index';
import { createEmptyDatabase, createLabDatabase, initVsql } from '../src/index';

const TABLES = [
  'plans',
  'customers',
  'subscriptions',
  'invoices',
  'agents',
  'tickets',
  'ticket_messages',
  'events',
] as const;

beforeAll(async () => {
  await initVsql();
});

describe('the generator', () => {
  it('produces the same SQL every time it runs', () => {
    expect(generateFixtureSql()).toBe(generateFixtureSql());
  });

  it('produces the file that is checked in', () => {
    // Editing the generator without regenerating is the failure this catches,
    // and it is the only thing standing between a seeded script and a fixture
    // that quietly drifts from the script that claims to describe it.
    const here = dirname(fileURLToPath(import.meta.url));
    const checkedIn = readFileSync(join(here, '..', 'src', 'fixtures', 'data.ts'), 'utf8');
    expect(renderModule(generateFixtureSql())).toBe(checkedIn);
  });

  it('survives the round trip through a template literal', () => {
    expect(FIXTURE_SQL).toBe(generateFixtureSql());
  });
});

describe('the database', () => {
  /** Every row of every table, as one comparable string. */
  function dump(exec: (sql: string) => { rows: unknown[][]; error: string | null }): string {
    return TABLES.map((table) => {
      const result = exec(`SELECT * FROM ${table} ORDER BY id`);
      expect(result.error).toBeNull();
      return `${table}\n${JSON.stringify(result.rows)}`;
    }).join('\n');
  }

  it('holds identical rows when it is built twice', () => {
    const first = createLabDatabase();
    const second = createLabDatabase();
    expect(dump((sql) => second.exec(sql))).toBe(dump((sql) => first.exec(sql)));
    first.close();
    second.close();
  });

  it('restores from the cached copy exactly as replaying the SQL would', () => {
    // Every lab database is restored from a serialised copy rather than by
    // replaying twelve thousand inserts. That shortcut is only allowed if the
    // two roads end in the same place.
    const restored = createLabDatabase();
    const replayed = createEmptyDatabase();
    expect(replayed.exec(FIXTURE_SQL).error).toBeNull();
    expect(dump((sql) => replayed.exec(sql))).toBe(dump((sql) => restored.exec(sql)));
    restored.close();
    replayed.close();
  });

  it('is not affected by anything a previous database did', () => {
    const first = createLabDatabase();
    const before = dump((sql) => first.exec(sql));
    first.exec('DELETE FROM events');
    first.exec("UPDATE customers SET company = 'wiped'");
    first.close();

    const second = createLabDatabase();
    expect(dump((sql) => second.exec(sql))).toBe(before);
    second.close();
  });
});
