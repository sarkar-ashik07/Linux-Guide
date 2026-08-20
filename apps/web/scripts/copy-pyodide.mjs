/**
 * Puts CPython's WebAssembly build where the browser can fetch it.
 *
 * The same job `copy-sql-wasm.mjs` does, and for the same reason: in Node
 * Pyodide finds its files on disk, and a browser cannot. Without this the
 * console would fall back to a public CDN, which means the course would run on
 * whatever CPython that CDN is serving today rather than the one in the
 * lockfile that CI tested. That is the class of lie the engines exist to
 * prevent, and it would be invisible until a Python release changed a message.
 *
 * Copied at build time rather than checked in, so the binary cannot drift from
 * the version in the lockfile.
 */

import { copyFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));

/*
 * Only what the browser actually asks for.
 *
 * The package also ships Node-only entry points and type declarations, and
 * copying the whole directory would add unnecessary megabytes
 * into `public/`. These five are the runtime: both loaders, the compiled
 * interpreter, the standard library, and the manifest it reads to find them.
 */
const NEEDED = new Set([
  'pyodide.mjs',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
]);

const dist = dirname(require.resolve('pyodide'));
const destination = join(here, '..', 'public', 'pyodide');

/*
 * The app and the engine must agree on which CPython this is.
 *
 * `pyodide` is a dependency of both: `@linuxguide/vpy` runs it, and this app
 * serves its files. If the two ever resolved to different versions, the browser
 * would run one CPython while every test in CI ran another — and the first sign
 * would be a lesson whose committed traceback stopped matching. Cheaper to fail
 * here, with a sentence saying what happened.
 */
const served = JSON.parse(readFileSync(join(dist, 'package.json'), 'utf8')).version;
const engine = JSON.parse(
  readFileSync(join(here, '..', '..', '..', 'packages', 'vpy', 'package.json'), 'utf8'),
).dependencies.pyodide;

if (!engine.includes(served.split('.').slice(0, 2).join('.'))) {
  console.error(
    `The app would serve pyodide ${served}, but @linuxguide/vpy asks for ${engine}. ` +
      'The browser and the tests would run different CPythons. Align them before building.',
  );
  process.exit(1);
}

mkdirSync(destination, { recursive: true });

const copied = readdirSync(dist).filter((name) => NEEDED.has(name));
for (const name of copied) copyFileSync(join(dist, name), join(destination, name));

const missing = [...NEEDED].filter((name) => !copied.includes(name));
if (missing.length > 0) {
  // Failing loudly here beats a 404 at runtime that looks like a network fault.
  console.error(`pyodide is missing ${missing.join(', ')} — did the package layout change?`);
  process.exit(1);
}

console.log(`copied ${copied.length} pyodide files from ${dist}`);
