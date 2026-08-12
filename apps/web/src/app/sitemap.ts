import { LESSONS } from '@linuxguide/curriculum';
import type { MetadataRoute } from 'next';

const BASE_URL = 'https://linuxguide.app';

/**
 * Lesson pages are the product's search surface, so they carry the highest
 * priority and every one is listed explicitly.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASE_URL, changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE_URL}/sandbox`, changeFrequency: 'monthly', priority: 0.6 },
    ...LESSONS.map((lesson) => ({
      url: `${BASE_URL}/learn/${lesson.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];
}
