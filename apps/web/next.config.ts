import type { NextConfig } from 'next';
import { resolve } from 'node:path';

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  output: 'standalone',
  outputFileTracingRoot: resolve(process.cwd(), '../..'),

  /*
   * The build directory, overridable per process.
   *
   * `next dev` and `next build` both write here, so a production build started
   * while a dev server is running overwrites the manifests underneath it and
   * every page starts returning 500. The Playwright suite does exactly that —
   * it builds before it runs — which cost real debugging time twice.
   *
   * The e2e config sets this to a directory of its own, so the two can run at
   * the same time without touching each other's output.
   */
  distDir: process.env.NEXT_DIST_DIR ?? '.next',

  // The workspace packages export TypeScript source rather than a build
  // artifact, so Next compiles them alongside the app. No build step between
  // editing a lesson and seeing it, and a stale dist cannot exist.
  transpilePackages: ['@linuxguide/vsh', '@linuxguide/curriculum'],

  headers() {
    return Promise.resolve([
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ]);
  },
};

export default config;
