import { ALL_MILESTONES, getChapter } from '@linuxguide/curriculum';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MilestoneRunner } from '@/components/test/MilestoneRunner';

interface PageProps {
  params: Promise<{ course: string; chapter: string }>;
}

/**
 * Only the chapters that actually carry a milestone.
 *
 * Most do not, so this is not `ALL_CHAPTERS` — a static page for every chapter
 * would render a runner that returns null and give the learner a blank screen
 * at a URL that looks real.
 */
export function generateStaticParams(): { course: string; chapter: string }[] {
  return ALL_MILESTONES.map((milestone) => ({
    course: milestone.courseSlug,
    chapter: milestone.chapterSlug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { course, chapter: chapterSlug } = await params;
  const milestone = getChapter(course, chapterSlug)?.milestone;
  if (!milestone) return { title: 'Exam not found' };

  return {
    title: milestone.title,
    // An exam page has nothing worth indexing and its answers should not be
    // crawlable. The lessons carry the search value.
    robots: { index: false, follow: true },
  };
}

export default async function MilestonePage({ params }: PageProps) {
  const { course, chapter: chapterSlug } = await params;
  const chapter = getChapter(course, chapterSlug);
  if (!chapter?.milestone) notFound();

  return <MilestoneRunner chapterPath={chapter.path} />;
}
