import { PYTHON_CHAPTERS, getPythonChapter } from '@linuxguide/curriculum';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PythonChapterLessons } from '@/components/python/PythonCourseOutline';
import { Eyebrow, Lede, PageShell, PageTitle } from '@/components/ui/Primitives';

/**
 * One Python chapter.
 *
 * Added because the sidebar had nowhere to send a chapter. Every registry
 * course has `[course]/[chapter]`, and Python's section could not draw a
 * chapter as a row without one — which is why it drew an unclickable label
 * instead and lost the number and the lock state along with the link.
 *
 * It carries the same three things a registry chapter page does: an intro
 * paragraph, a stated goal, and the lesson list. The first draft had only a
 * one-line summary, because `PythonChapterInput` had no `intro` or `goal` — so
 * the course claiming the better teaching model had the thinner page in front
 * of it. Both fields are now on the type and required by the schema.
 */

interface PageProps {
  params: Promise<{ chapter: string }>;
}

export function generateStaticParams(): { chapter: string }[] {
  return PYTHON_CHAPTERS.map((chapter) => ({ chapter: chapter.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { chapter: chapterSlug } = await params;
  const chapter = getPythonChapter(chapterSlug);
  if (!chapter) return { title: 'Chapter not found' };

  return {
    title: chapter.title,
    description: chapter.summary,
    alternates: { canonical: `/learning/python-from-zero/${chapter.slug}` },
  };
}

export default async function PythonChapterPage({ params }: PageProps) {
  const { chapter: chapterSlug } = await params;
  const chapter = getPythonChapter(chapterSlug);
  if (!chapter) notFound();

  const number = PYTHON_CHAPTERS.findIndex((candidate) => candidate.slug === chapter.slug) + 1;

  return (
    <PageShell>
      <Eyebrow>
        <Link href="/learning/python-from-zero" className="hover:underline">
          Python from Zero
        </Link>{' '}
        · Chapter {String(number).padStart(2, '0')}
      </Eyebrow>
      <PageTitle>{chapter.title}</PageTitle>
      <Lede>{chapter.intro}</Lede>

      <div className="border-line bg-surface mt-6 rounded border px-5 py-4">
        <p className="text-accent mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em]">
          By the end of this chapter
        </p>
        <p className="prose-lesson text-fg">{chapter.goal}</p>
      </div>

      <div className="mt-8">
        <PythonChapterLessons chapterSlug={chapter.slug} />
      </div>
    </PageShell>
  );
}
