import { ALL_CHAPTERS, getChapter, getCourse } from '@linuxguide/curriculum';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChapterLessonList } from '@/components/learning/ChapterLessonList';
import { Eyebrow, Lede, PageShell, PageTitle } from '@/components/ui/Primitives';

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
  if (!chapter) return { title: 'Chapter not found' };

  return {
    title: chapter.title,
    description: chapter.intro.slice(0, 160),
    alternates: { canonical: `/learning/${chapter.path}` },
  };
}

export default async function ChapterPage({ params }: PageProps) {
  const { course: courseSlug, chapter: chapterSlug } = await params;
  const chapter = getChapter(courseSlug, chapterSlug);
  const course = getCourse(courseSlug);
  if (!chapter || !course) notFound();

  return (
    <PageShell>
      <Eyebrow>
        <Link href={`/learning/${course.slug}`} className="hover:underline">
          {course.title}
        </Link>{' '}
        · Chapter {String(chapter.number).padStart(2, '0')}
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
        <ChapterLessonList chapterPath={chapter.path} />
      </div>
    </PageShell>
  );
}
