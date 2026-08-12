import {
  LESSONS,
  getLessonBySlug,
  getNextLesson,
  getPhase,
  getPreviousLesson,
} from '@linuxguide/curriculum';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LessonRunner } from '@/components/lesson/LessonRunner';
import { ProseRenderer } from '@/components/prose/ProseRenderer';
import { RichText, toPlainText } from '@/components/prose/RichText';
import { ButtonLink, Eyebrow, SectionHeading } from '@/components/ui/Primitives';

interface PageProps {
  params: Promise<{ slug: string }>;
}

/** Every lesson is prerendered at build time — content never changes per request. */
export function generateStaticParams(): { slug: string }[] {
  return LESSONS.map((lesson) => ({ slug: lesson.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) return { title: 'Lesson not found' };

  return {
    title: lesson.title,
    description: lesson.seo.description,
    keywords: lesson.seo.keywords,
    alternates: { canonical: `/learn/${lesson.slug}` },
    openGraph: {
      type: 'article',
      title: `${lesson.title} · Linux Guide`,
      description: lesson.seo.description,
    },
  };
}

export default async function LessonPage({ params }: PageProps) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) notFound();

  const phase = getPhase(lesson.phase);
  const previous = getPreviousLesson(lesson.id);
  const next = getNextLesson(lesson.id);

  return (
    <article className="mx-auto w-full max-w-3xl px-5 pb-24 pt-8 sm:px-7">
      {/* Structured data so search engines can surface this as a lesson. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'LearningResource',
            name: lesson.title,
            description: lesson.seo.description,
            educationalLevel: 'Beginner',
            timeRequired: `PT${lesson.estimatedMinutes}M`,
            teaches: lesson.outcomes.map(toPlainText),
            isPartOf: { '@type': 'Course', name: 'Linux Guide' },
          }),
        }}
      />

      <header className="mb-8">
        <Eyebrow>
          Phase {String(lesson.phase).padStart(2, '0')} · {phase?.title}
        </Eyebrow>
        <h1 className="mb-2.5 mt-2.5 text-balance font-mono text-[27px] font-bold leading-tight tracking-tight">
          {lesson.title}
        </h1>
        <p className="prose-lesson text-muted max-w-[52ch] text-lg italic">
          <RichText>{lesson.tagline}</RichText>
        </p>
        <p className="text-faint mt-4 font-mono text-[11px] uppercase tracking-wider">
          {lesson.estimatedMinutes} min · {lesson.drills.length} drills ·{' '}
          {lesson.terminal?.objectives.length ?? 0} objectives
        </p>
      </header>

      <section className="border-line bg-surface mb-10 rounded border px-5 py-4">
        <p className="text-accent mb-2 font-mono text-[10px] uppercase tracking-[0.12em]">
          By the end you can
        </p>
        <ul className="prose-lesson text-muted flex list-outside list-disc flex-col gap-1.5 pl-5 text-[1rem]">
          {lesson.outcomes.map((outcome, index) => (
            <li key={index}>
              <RichText>{outcome}</RichText>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-12">
        <ProseRenderer blocks={lesson.body} />
      </section>

      {lesson.commands.length > 0 ? (
        <section className="mb-12">
          <SectionHeading>The commands</SectionHeading>
          <div className="border-line overflow-hidden rounded border">
            {lesson.commands.map((reference, index) => (
              <div
                key={reference.command}
                className={`grid gap-x-4 gap-y-1 px-4 py-2.5 sm:grid-cols-[minmax(9rem,13rem)_1fr] ${
                  index % 2 === 0 ? 'bg-surface' : ''
                } ${index === lesson.commands.length - 1 ? '' : 'border-line border-b'}`}
              >
                <code className="text-accent break-words font-mono text-[12.5px] font-semibold">
                  {reference.command}
                </code>
                <span className="text-muted text-[13.5px]">
                  <RichText>{reference.description}</RichText>
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <LessonRunner lessonId={lesson.id} />

      <nav
        className="border-line mt-12 flex flex-wrap items-center gap-3 border-t pt-6"
        aria-label="Lesson navigation"
      >
        {previous ? (
          <ButtonLink href={`/learn/${previous.slug}`} variant="ghost">
            ← Previous
          </ButtonLink>
        ) : (
          <Link href="/" className="text-faint hover:text-accent font-mono text-xs">
            ← Dashboard
          </Link>
        )}
        <span className="flex-1" />
        {next ? (
          <ButtonLink href={`/learn/${next.slug}`}>Next → {next.title}</ButtonLink>
        ) : (
          <ButtonLink href="/">Back to dashboard</ButtonLink>
        )}
      </nav>
    </article>
  );
}
