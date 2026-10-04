import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Spread rather than `workers: undefined`: under exactOptionalPropertyTypes
  // an explicit undefined is not the same as an absent key, and absent is what
  // makes Playwright pick its own default locally.
  ...(process.env.CI ? { workers: 1 } : {}),
  reporter: process.env.CI ? ([['html'], ['github']] as const) : 'list',

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },

  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],

  // Tests run against a production build, so what CI verifies is what ships.
  webServer: {
    command: `pnpm build && node scripts/serve-static.mjs ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    // Built into its own directory so this cannot overwrite the manifests of a
    // dev server running on port 3000. Without it, `pnpm test:e2e` silently
    // breaks every page of the app you are working in.
    env: { NEXT_DIST_DIR: '.next-e2e' },
  },
});
