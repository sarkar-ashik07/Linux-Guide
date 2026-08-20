/**
 * Run a query against the course database and print what it returns.
 *
 * Every result table printed in a lesson has to be the table the learner will
 * see. The rule is that transcripts are never written from memory, and a rule
 * that is inconvenient to follow gets broken — so this exists to make following
 * it the path of least effort.
 *
 * ```
 * pnpm --filter @linuxguide/vsql query "SELECT count(*) FROM customers"
 * pnpm --filter @linuxguide/vsql query --ts "SELECT name FROM plans"
 * ```
 *
 * `--ts` prints the rows as a `table` prose block, ready to paste into a
 * lesson. Copying the shape by hand is where a stray cell goes missing.
 *
 * It loads `sql.js` and the fixture directly rather than importing the engine,
 * because `src/` uses extensionless imports that Node's resolver will not
 * follow. Nothing here duplicates engine behaviour beyond `exec`.
 */

import initSqlJs from 'sql.js';
import { FIXTURE_SQL } from '../src/fixtures/data.ts';

const args = process.argv.slice(2);
const asBlock = args.includes('--ts');
const argued = args.filter((argument) => argument !== '--ts').join(' ');

/* Read from stdin when no query was argued, because a shell eats the newlines
   in a quoted argument and a multi-line query is the normal case here. */
async function fromStdin(): Promise<string> {
  if (process.stdin.isTTY) return '';
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString('utf8');
}

const sql = argued.trim() === '' ? await fromStdin() : argued;

if (sql.trim() === '') {
  console.error('usage: pnpm --filter @linuxguide/vsql query [--ts] "SELECT ..."');
  console.error('   or: ... query [--ts] < query.sql');
  process.exit(2);
}

const SQL = await initSqlJs();
const db = new SQL.Database();
db.run(FIXTURE_SQL);

/** How SQLite's own shell writes a null, and how the console renders one. */
function text(value: unknown): string {
  if (value === null) return 'NULL';
  if (value instanceof Uint8Array) return `<${value.length.toString()} bytes>`;
  if (typeof value === 'number' || typeof value === 'bigint') return value.toString();
  if (typeof value === 'string') return value;
  return '';
}

/** A TypeScript string literal, quoted the way Prettier would leave it. */
function literal(value: string): string {
  return value.includes("'") ? `"${value}"` : `'${value}'`;
}

let results;
try {
  results = db.exec(sql);
} catch (error) {
  console.error(error instanceof Error ? error.message : text(error));
  process.exit(1);
}

if (results.length === 0) {
  console.log('(no rows)');
  process.exit(0);
}

for (const result of results) {
  const rows = result.values.map((row) => row.map(text));

  if (asBlock) {
    console.log('{');
    console.log(`  type: 'table',`);
    console.log(`  headers: [${result.columns.map(literal).join(', ')}],`);
    console.log('  rows: [');
    for (const row of rows) console.log(`    [${row.map(literal).join(', ')}],`);
    console.log('  ],');
    console.log('},');
    continue;
  }

  const widths = result.columns.map((column, index) =>
    Math.max(column.length, ...rows.map((row) => (row[index] ?? '').length)),
  );
  const line = (cells: string[]) =>
    cells.map((cell, index) => cell.padEnd(widths[index] ?? 0)).join('  ');

  console.log(line(result.columns));
  console.log(widths.map((width) => '-'.repeat(width)).join('  '));
  for (const row of rows) console.log(line(row));
  console.log(`(${rows.length.toString()} row${rows.length === 1 ? '' : 's'})`);
}

db.close();
