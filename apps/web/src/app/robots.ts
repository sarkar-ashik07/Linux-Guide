import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Personal, storage-backed and meaningless to a crawler.
      disallow: ['/review'],
    },
    sitemap: 'https://linux.karwalo.in/sitemap.xml',
  };
}
