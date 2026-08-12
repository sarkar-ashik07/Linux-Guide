import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    globals: true,
    environment: 'node',
    // Playwright owns tests/e2e; vitest must not try to run those.
    include: ['tests/unit/**/*.test.ts'],
  },
});
