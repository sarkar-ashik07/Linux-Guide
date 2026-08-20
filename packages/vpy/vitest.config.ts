import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    /*
     * One CPython for the whole suite, loaded once.
     *
     * The defaults run test files in parallel, each in its own module registry,
     * which means one full CPython per file. Four files was enough to have the
     * runner killed for running out of memory. `initPython` is idempotent and
     * every session is isolated from every other, so sharing one interpreter
     * costs nothing in correctness and is what makes this suite finish in
     * seconds instead of being killed.
     */
    fileParallelism: false,
    isolate: false,
    poolOptions: { forks: { singleFork: true } },
    /*
     * Loading CPython costs about a second and a half, and the interrupt tests
     * deliberately run an endless loop. The default five-second timeout is too
     * tight for both.
     */
    testTimeout: 30_000,
    hookTimeout: 60_000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: ['src/index.ts', 'src/python.ts'],
      thresholds: {
        statements: 80,
        branches: 75,
        functions: 80,
        lines: 80,
      },
    },
  },
});
