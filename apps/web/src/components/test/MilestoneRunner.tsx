'use client';

import { getChapterByPath, getCourseOf, nextChapterIn } from '@linuxguide/curriculum';
import { ExamRunner } from '@/components/test/ExamRunner';
import { useProgress } from '@/lib/progress/store';

/**
 * The gate at the end of a run of chapters.
 *
 * Same machinery as a chapter test, and deliberately so — a learner who has
 * sat three chapter tests should recognise the shape of this immediately, and
 * find that only the questions got harder.
 */
export function MilestoneRunner({ chapterPath }: { chapterPath: string }) {
  const { outline, hydrated } = useProgress();

  const chapter = getChapterByPath(chapterPath);
  const course = chapter ? getCourseOf(chapter) : undefined;

  const node = outline
    .flatMap((courseNode) => courseNode.chapters)
    .find((candidate) => candidate.chapter.path === chapterPath);

  const milestone = chapter?.milestone;
  if (!chapter || !course || !milestone) return null;

  const nextChapter = nextChapterIn(course, chapter);

  return (
    <ExamRunner
      progressPath={milestone.path}
      locked={hydrated && node?.milestone?.status === 'locked'}
      lockedReason={node?.milestone?.lockedReason}
      eyebrow={`${course.title} · Milestone ${milestone.number.toString()}`}
      title={milestone.title}
      intro={milestone.intro}
      noun="exam"
      items={milestone.items}
      lab={milestone.lab}
      environment={course.environment}
      terminalLabel={`milestone-${milestone.number.toString()}`}
      back={{ href: `/learning/${chapter.path}`, label: 'Back to the chapter' }}
      onPass={
        nextChapter
          ? {
              message: `Everything right, first time or not. That is three chapters proven rather than three chapters read — Chapter ${nextChapter.number.toString()} is now open.`,
              href: `/learning/${nextChapter.path}`,
              label: `Start Chapter ${nextChapter.number.toString()} → ${nextChapter.title}`,
            }
          : {
              message: 'Everything right. That is the whole course proven, not just read.',
              href: `/learning/${course.slug}`,
              label: 'Back to the course',
            }
      }
    />
  );
}
