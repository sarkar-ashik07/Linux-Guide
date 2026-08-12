import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/nav/SiteHeader';
import { ProgressProvider } from '@/lib/progress/store';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://linuxguide.app'),
  title: {
    default: 'Linux Guide — learn Linux by doing it',
    template: '%s · Linux Guide',
  },
  description:
    'An interactive Linux course for beginners, built around a Linux emulator that runs in your browser. Read a little, then type until it is yours.',
  openGraph: {
    type: 'website',
    siteName: 'Linux Guide',
    title: 'Linux Guide — learn Linux by doing it',
    description:
      'Interactive Linux lessons with a real prompt, a safe sandbox, and drills that check what you typed.',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbf9f6' },
    { media: '(prefers-color-scheme: dark)', color: '#14110d' },
  ],
};

/**
 * Applies the stored theme before first paint.
 *
 * Without this the page renders in the OS theme and then snaps to the stored
 * preference — the classic dark-mode flash. It must be inline and synchronous
 * to run before the browser paints.
 */
const THEME_SCRIPT = `
try {
  var stored = localStorage.getItem('linuxguide.theme');
  if (stored === 'light' || stored === 'dark') {
    document.documentElement.dataset.theme = stored;
  }
} catch (error) {}
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="focus:bg-accent focus:text-bg sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:px-3 focus:py-2 focus:font-mono focus:text-xs"
        >
          Skip to content
        </a>
        <ProgressProvider>
          <SiteHeader />
          <main id="main">{children}</main>
        </ProgressProvider>
      </body>
    </html>
  );
}
