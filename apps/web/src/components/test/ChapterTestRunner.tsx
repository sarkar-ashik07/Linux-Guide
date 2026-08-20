'use client';

import { getChapterByPath, getCourseOf, nextChapterIn } from '@linuxguide/curriculum';
import Link from 'next/link';
import { ExamRunner } from '@/components/test/ExamRunner';
import { useProgress } from '@/lib/progress/store';

/**
 * The gate at the end of one chapter.
 *
 * All of the behaviour lives in {@link ExamRunner}; this decides what the
 * exam is called, where its progress is recorded, and what passing opens —
 * which is the milestone exam where there is one, and the next chapter
 * otherwise.
 */
export function ChapterTestRunner({ chapterPath }: { chapterPath: string }) {
  const { outline, hydrated } = useProgress();

  const chapter = getChapterByPath(chapterPath);
  const course = chapter ? getCourseOf(chapter) : undefined;

  const node = outline
    .flatMap((courseNode) => courseNode.chapters)
    .find((candidate) => candidate.chapter.path === chapterPath);

  if (!chapter || !course) return null;

  /*
   * Progress is keyed by the *test* path, not the chapter path.
   *
   * `navigation.ts` reads `chapter.test.path` to decide whether a chapter is
   * finished. Recording against `chapterPath` here wrote to a key nothing ever
   * read, so passing a test unlocked nothing — the one bug in this file that
   * cannot be seen by looking at this file alone.
   */
  const testPath = chapter.test.path;
  const nextChapter = nextChapterIn(course, chapter);
  const milestone = chapter.milestone;

  // A chapter that ends in a milestone does not open the next chapter, and the
  // pass screen has to say so or the learner goes looking for a chapter that
  // is still shut.
  const onPass = milestone
    ? {
        message: `Every answer right, and every goal done. Chapter ${chapter.number.toString()} is finished. One exam now stands between you and the rest of the course — it covers everything you have learned so far.`,
        href: `/learning/${milestone.path}`,
        label: 'Take the milestone exam →',
      }
    : nextChapter
      ? {
          message: `Every answer right, and every goal done. Chapter ${chapter.number.toString()} is finished. Chapter ${nextChapter.number.toString()} is now open.`,
          href: `/learning/${nextChapter.path}`,
          label: `Start Chapter ${nextChapter.number.toString()} → ${nextChapter.title}`,
        }
      : {
          message: `Every answer right, and every goal done. Chapter ${chapter.number.toString()} is finished.`,
          href: `/learning/${course.slug}`,
          label: 'Back to the course',
        };

  return (
    <ExamRunner
      progressPath={testPath}
      locked={hydrated && node?.test.status === 'locked'}
      lockedReason={node?.test.lockedReason}
      eyebrow={
        <>
          <Link href={`/learning/${chapter.path}`} className="hover:underline">
            {chapter.title}
          </Link>{' '}
          · Chapter test
        </>
      }
      title={`Chapter ${chapter.number.toString()} test`}
      intro={`${chapter.test.items.length.toString()} questions on everything in this chapter.`}
      noun="test"
      items={chapter.test.items}
      lab={chapter.test.lab}
      environment={course.environment}
      terminalLabel={`${chapter.slug}-test`}
      back={{ href: `/learning/${chapter.path}`, label: 'Back to the lessons' }}
      onPass={onPass}
    />
  );
}
