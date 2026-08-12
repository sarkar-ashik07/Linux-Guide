import { ALL_LESSONS, getChapter, getCourse, getLesson } from '@linuxguide/curriculum';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LessonRunner } from '@/components/lesson/LessonRunner';
import { toPlainText } from '@/components/prose/RichText';

interface PageProps {
  params: Promise<{ course: string; chapter: string; lesson: string }>;
}

/** Every lesson is prerendered — content never changes per request. */
export function generateStaticParams(): { course: string; chapter: string; lesson: string }[] {
  return ALL_LESSONS.map((lesson) => ({
    course: lesson.courseSlug,
    chapter: lesson.chapterSlug,
    lesson: lesson.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { course, chapter, lesson: lessonSlug } = await params;
  const lesson = getLesson(course, chapter, lessonSlug);
  if (!lesson) return { title: 'Lesson not found' };

  return {
    title: lesson.title,
    description: lesson.seo.description,
    keywords: lesson.seo.keywords,
    alternates: { canonical: `/learning/${lesson.path}` },
    openGraph: {
      type: 'article',
      title: `${lesson.title} · Linux Guide`,
      description: lesson.seo.description,
    },
  };
}

export default async function LessonPage({ params }: PageProps) {
  const { course: courseSlug, chapter: chapterSlug, lesson: lessonSlug } = await params;

  const lesson = getLesson(courseSlug, chapterSlug, lessonSlug);
  const chapter = getChapter(courseSlug, chapterSlug);
  const course = getCourse(courseSlug);
  if (!lesson || !chapter || !course) notFound();

  return (
    <>
      {/* Structured data so search engines can surface this as a lesson. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'LearningResource',
            name: lesson.title,
            description: lesson.seo.description,
            educationalLevel: course.level,
            timeRequired: `PT${lesson.minutes}M`,
            teaches: lesson.objectives.map(toPlainText),
            isPartOf: { '@type': 'Course', name: course.title },
          }),
        }}
      />
      <LessonRunner lessonPath={lesson.path} />
    </>
  );
}
