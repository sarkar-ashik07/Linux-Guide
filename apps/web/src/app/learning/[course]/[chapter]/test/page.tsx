import { ALL_CHAPTERS, getChapter } from '@linuxguide/curriculum';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ChapterTestRunner } from '@/components/test/ChapterTestRunner';

interface PageProps {
  params: Promise<{ course: string; chapter: string }>;
}

export function generateStaticParams(): { course: string; chapter: string }[] {
  return ALL_CHAPTERS.map((chapter) => ({
    course: chapter.courseSlug,
    chapter: chapter.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { course, chapter: chapterSlug } = await params;
  const chapter = getChapter(course, chapterSlug);
  if (!chapter) return { title: 'Test not found' };

  return {
    title: `${chapter.title} — test`,
    // A test page has nothing worth indexing and its answers should not be
    // crawlable. The lessons carry the search value.
    robots: { index: false, follow: true },
  };
}

export default async function ChapterTestPage({ params }: PageProps) {
  const { course, chapter: chapterSlug } = await params;
  const chapter = getChapter(course, chapterSlug);
  if (!chapter) notFound();

  return <ChapterTestRunner chapterPath={chapter.path} />;
}
