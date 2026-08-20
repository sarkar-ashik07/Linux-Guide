import { PYTHON_CHAPTERS, getPythonChapter } from '@linuxguide/curriculum';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PythonExam } from '@/components/python/PythonExam';

interface PageProps {
  params: Promise<{ chapter: string }>;
}

export function generateStaticParams(): { chapter: string }[] {
  return PYTHON_CHAPTERS.map((chapter) => ({ chapter: chapter.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { chapter: slug } = await params;
  const chapter = getPythonChapter(slug);
  if (!chapter) return { title: 'Test not found' };

  return {
    title: `${chapter.title} — test`,
    description: `Check what stuck from ${chapter.title}.`,
    alternates: { canonical: `/learning/python-from-zero/${slug}/test` },
    // A test page has nothing to offer a search result and everything to lose
    // from being indexed with its questions in the snippet.
    robots: { index: false, follow: true },
  };
}

export default async function PythonChapterTestPage({ params }: PageProps) {
  const { chapter: slug } = await params;
  const chapter = getPythonChapter(slug);
  if (!chapter) notFound();

  return (
    <main className="mx-auto w-full max-w-[52rem] px-5 py-10">
      <nav className="border-line mb-8 border-b pb-3">
        <p className="text-faint font-mono text-[11px]">
          <Link href="/learning/python-from-zero" className="hover:text-fg">
            Python from Zero
          </Link>
          <span className="mx-2">/</span>
          {chapter.title}
          <span className="mx-2">/</span>
          <span className="text-fg">Test</span>
        </p>
      </nav>

      <h1 className="mb-3 font-mono text-[27px] font-bold tracking-tight">
        {chapter.title} — test
      </h1>
      <p className="prose-lesson text-muted mb-8 max-w-[52ch] text-lg">
        {chapter.test.questions.length} questions, then a program to write. Every answer has to be
        right and every goal has to be met. You can retake it as many times as you like.
      </p>

      <PythonExam chapterSlug={chapter.slug} />
    </main>
  );
}
