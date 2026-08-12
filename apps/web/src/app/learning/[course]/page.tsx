import { COURSES, getCourse } from '@linuxguide/curriculum';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ChapterList } from '@/components/learning/ChapterList';
import { Eyebrow, Lede, PageShell, PageTitle } from '@/components/ui/Primitives';

interface PageProps {
  params: Promise<{ course: string }>;
}

export function generateStaticParams(): { course: string }[] {
  return COURSES.map((course) => ({ course: course.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { course: slug } = await params;
  const course = getCourse(slug);
  if (!course) return { title: 'Course not found' };

  return {
    title: course.title,
    description: course.subtitle,
    alternates: { canonical: `/learning/${course.slug}` },
  };
}

export default async function CoursePage({ params }: PageProps) {
  const { course: slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();

  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Course',
            name: course.title,
            description: course.description,
            educationalLevel: course.level,
            hasCourseInstance: course.chapters.map((chapter) => ({
              '@type': 'CourseInstance',
              name: chapter.title,
              description: chapter.goal,
            })),
          }),
        }}
      />

      <Eyebrow>Course {String(course.number).padStart(2, '0')}</Eyebrow>
      <PageTitle>{course.title}</PageTitle>
      <Lede>{course.description}</Lede>

      <p className="text-faint mt-4 font-mono text-[11px] uppercase tracking-wider">
        {course.chapters.length} chapters · {course.lessonCount} lessons · about{' '}
        {Math.round(course.minutes / 60)} hours
      </p>

      <div className="mt-8">
        <ChapterList courseSlug={course.slug} />
      </div>
    </PageShell>
  );
}
