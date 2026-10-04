import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Personal, storage-backed and meaningless to a crawler.
      disallow: ['/review'],
    },
    sitemap: 'https://linuxguide.app/sitemap.xml',
  };
}
