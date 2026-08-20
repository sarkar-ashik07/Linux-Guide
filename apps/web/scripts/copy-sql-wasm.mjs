/**
 * Puts SQLite's WebAssembly binary where the browser can fetch it.
 *
 * `sql.js` ships `sql-wasm.wasm` beside its JavaScript, and in Node it finds it
 * on the filesystem. A browser cannot do that, so the file has to be served
 * from `public/` and asked for by URL.
 *
 * Copied at build time rather than checked in, so the binary can never drift
 * from the version in the lockfile — a mismatch there would mean the course
 * ran on a different SQLite than the one CI tested, which is exactly the class
 * of lie the engine exists to prevent.
 */

import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));

/*
 * Both names, because `sql.js` ships one binary under two.
 *
 * The Node build asks for `sql-wasm.wasm` and the browser build asks for
 * `sql-wasm-browser.wasm`. They are byte-identical, and which one gets
 * requested is the bundler's choice, not ours — copying only the first meant
 * the console loaded in tests and 404'd in a browser.
 */
const NAMES = ['sql-wasm.wasm', 'sql-wasm-browser.wasm'];

const dist = dirname(require.resolve('sql.js'));
const destination = join(here, '..', 'public');

mkdirSync(destination, { recursive: true });
for (const name of NAMES) copyFileSync(join(dist, name), join(destination, name));

console.log(`copied ${NAMES.join(' and ')} from ${dist}`);
