import { ALL_CHAPTERS, ALL_LESSONS, COURSES } from '@linuxguide/curriculum';
import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const BASE_URL = 'https://linuxguide.app';

/**
 * Lesson pages are the product's search surface, so they carry the highest
 * priority and every one is listed explicitly.
 *
 * Chapter tests and milestone exams are deliberately absent: they have no
 * content worth indexing, and their answers should not be crawlable.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASE_URL, changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE_URL}/learning`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/practice`, changeFrequency: 'monthly', priority: 0.6 },
    ...COURSES.map((course) => ({
      url: `${BASE_URL}/learning/${course.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
    ...ALL_CHAPTERS.map((chapter) => ({
      url: `${BASE_URL}/learning/${chapter.path}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...ALL_LESSONS.map((lesson) => ({
      url: `${BASE_URL}/learning/${lesson.path}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];
}
