import { PYTHON_CHAPTERS, getPythonLesson } from '@linuxguide/curriculum';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PythonLessonRunner } from '@/components/python/PythonLessonRunner';

interface PageProps {
  params: Promise<{ chapter: string; lesson: string }>;
}

/** Every lesson is prerendered — content never changes per request. */
export function generateStaticParams(): { chapter: string; lesson: string }[] {
  return PYTHON_CHAPTERS.flatMap((chapter) =>
    chapter.lessons.map((lesson) => ({ chapter: chapter.slug, lesson: lesson.slug })),
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { chapter, lesson: lessonSlug } = await params;
  const found = getPythonLesson(chapter, lessonSlug);
  if (!found) return { title: 'Lesson not found' };

  return {
    title: found.lesson.title,
    description: found.lesson.summary,
    alternates: { canonical: `/learning/python-from-zero/${chapter}/${lessonSlug}` },
    openGraph: {
      type: 'article',
      title: `${found.lesson.title} · Python from Zero`,
      description: found.lesson.summary,
    },
  };
}

export default async function PythonLessonPage({ params }: PageProps) {
  const { chapter: chapterSlug, lesson: lessonSlug } = await params;
  const found = getPythonLesson(chapterSlug, lessonSlug);
  if (!found) notFound();

  const { lesson, chapter, number } = found;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'LearningResource',
            name: lesson.title,
            description: lesson.summary,
            educationalLevel: 'beginner',
            timeRequired: `PT${lesson.minutes}M`,
            teaches: lesson.objectives,
            isPartOf: { '@type': 'Course', name: 'Python from Zero' },
          }),
        }}
      />

      <nav className="border-line mx-auto w-full max-w-[52rem] border-b px-5 py-3">
        <p className="text-faint font-mono text-[11px]">
          <Link href="/learning/python-from-zero" className="hover:text-fg">
            Python from Zero
          </Link>
          <span className="mx-2">/</span>
          {chapter.title}
          <span className="mx-2">/</span>
          <span className="text-fg">
            Lesson {number} — {lesson.title}
          </span>
        </p>
      </nav>

      {/*
        The link onward lives inside the runner, not here.

        This is a server component and cannot know whether the lesson is open.
        Rendering the footer here offered "take the test" from the middle of a
        locked lesson — a way past the gate, printed on the gate itself.
      */}
      <PythonLessonRunner chapterSlug={chapter.slug} lessonSlug={lesson.slug} />
    </>
  );
}
