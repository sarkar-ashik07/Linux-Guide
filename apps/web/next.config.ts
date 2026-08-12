import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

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
