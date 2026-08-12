'use client';

import {
  getChapterByPath,
  getCourseOf,
  nextChapterIn,
  type TestItem,
} from '@linuxguide/curriculum';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { isAnswered, isCorrect } from '@/lib/test/answers';
import { prepareTest } from '@/lib/test/prepare';
import { RichText } from '@/components/prose/RichText';
import {
  Button,
  ButtonLink,
  Eyebrow,
  PageShell,
  PageTitle,
  ProgressBar,
} from '@/components/ui/Primitives';
import { useProgress } from '@/lib/progress/store';

/**
 * The gate at the end of a chapter.
 *
 * Closed book by design: no hints, no "show answer", no command list, and no
 * explanation until the whole test is submitted. Every answer must be right,
 * which is only fair because the questions come straight from what the chapter
 * taught and there are unlimited retakes.
 *
 * Order is shuffled per attempt, so a second run cannot be passed by
 * remembering which position was correct last time.
 */
type Phase = 'intro' | 'running' | 'result';

export function ChapterTestRunner({ chapterPath }: { chapterPath: string }) {
  const { testProgress, recordTestAttempt, outline, hydrated } = useProgress();

  const chapter = getChapterByPath(chapterPath);
  const course = chapter ? getCourseOf(chapter) : undefined;

  const node = outline
    .flatMap((courseNode) => courseNode.chapters)
    .find((candidate) => candidate.chapter.path === chapterPath);

  const [phase, setPhase] = useState<Phase>('intro');
  const [attemptSeed, setAttemptSeed] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  /**
   * One question on screen at a time.
   *
   * A wall of twelve questions is the same mistake the old lesson page made:
   * everything visible, nothing obviously first. Going back is allowed, because
   * changing your mind after seeing a later question is thinking, not cheating.
   */
  const [questionIndex, setQuestionIndex] = useState(0);

  const items = useMemo(() => {
    if (!chapter) return [];
    return prepareTest(chapter.test.items, attemptSeed);
  }, [chapter, attemptSeed]);

  if (!chapter || !course) return null;

  const record = testProgress(chapterPath);
  const locked = hydrated && node?.test.status === 'locked';

  // ---------------------------------------------------------------- locked

  if (locked) {
    return (
      <PageShell>
        <Eyebrow>Chapter test</Eyebrow>
        <PageTitle>{chapter.title}</PageTitle>
        <div className="border-line bg-surface mt-6 rounded border p-5">
          {/* `locked` is only true when `node` exists, so this cannot be nullish. */}
          <p className="prose-lesson text-fg mb-4">🔒 {node.test.lockedReason}</p>
          <ButtonLink href={`/learning/${chapter.path}`}>Back to the lessons</ButtonLink>
        </div>
      </PageShell>
    );
  }

  // ----------------------------------------------------------------- intro

  if (phase === 'intro') {
    return (
      <PageShell>
        <Eyebrow>
          <Link href={`/learning/${chapter.path}`} className="hover:underline">
            {chapter.title}
          </Link>{' '}
          · Chapter test
        </Eyebrow>
        <PageTitle>Chapter {chapter.number} test</PageTitle>

        <div className="border-line bg-surface mt-6 rounded border p-5">
          <p className="prose-lesson text-fg mb-4">
            {chapter.test.items.length} questions on everything in this chapter.
          </p>
          <ul className="prose-lesson text-muted mb-5 flex list-outside list-disc flex-col gap-1.5 pl-5">
            <li>You need every answer right to pass.</li>
            <li>There are no hints and no command list on this page.</li>
            <li>You can retake it as many times as you like.</li>
            <li>Nothing is timed. Take as long as you want.</li>
          </ul>

          {hydrated && record.passedAt !== undefined ? (
            <p className="text-pass mb-4 font-mono text-[11px] font-bold uppercase tracking-[0.1em]">
              ✓ Already passed — this is practice
            </p>
          ) : null}
          {hydrated && record.attempts > 0 && record.passedAt === undefined ? (
            <p className="text-muted mb-4 font-mono text-[11px]">
              Attempt {record.attempts + 1}. Last time you got {record.lastAttempt?.correct} of{' '}
              {record.lastAttempt?.total}.
            </p>
          ) : null}

          <Button
            onClick={() => {
              setAnswers({});
              setWrongIds([]);
              setQuestionIndex(0);
              setPhase('running');
            }}
          >
            Start the test →
          </Button>
        </div>
      </PageShell>
    );
  }

  // ---------------------------------------------------------------- result

  if (phase === 'result') {
    const correct = items.length - wrongIds.length;
    const passed = wrongIds.length === 0;
    const nextChapter = nextChapterIn(course, chapter);

    // Which lessons the missed questions came from, so "study this" is concrete.
    const missedItems = chapter.test.items.filter((item) => wrongIds.includes(item.id));

    return (
      <PageShell>
        <Eyebrow>Chapter test</Eyebrow>
        <PageTitle>{passed ? 'Passed' : 'Not yet'}</PageTitle>

        <div
          className={`bg-surface mt-6 rounded border p-5 ${passed ? 'border-pass' : 'border-fail'}`}
        >
          <div className="mb-4 flex items-center gap-3">
            <ProgressBar done={correct} total={items.length} width={18} />
            <span className="font-mono text-sm font-bold tabular-nums">
              {correct} / {items.length}
            </span>
          </div>

          {passed ? (
            <>
              <p className="prose-lesson text-fg mb-5">
                Every answer was right. Chapter {chapter.number} is finished.
                {nextChapter ? ` Chapter ${nextChapter.number} is now open.` : ''}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {nextChapter ? (
                  <ButtonLink href={`/learning/${nextChapter.path}`}>
                    Start Chapter {nextChapter.number} → {nextChapter.title}
                  </ButtonLink>
                ) : (
                  <ButtonLink href={`/learning/${course.slug}`}>Back to the course</ButtonLink>
                )}
              </div>
            </>
          ) : (
            <>
              <p className="prose-lesson text-fg mb-4">
                You need every answer right to pass. Go back over these, then try again.
              </p>
              <ul className="mb-5 flex flex-col gap-2">
                {missedItems.map((item) => (
                  <li key={item.id} className="border-line rounded border px-3 py-2.5">
                    <p className="prose-lesson text-fg text-[0.95rem]">
                      <RichText>{item.kind === 'command' ? item.prompt : item.question}</RichText>
                    </p>
                    <p className="prose-lesson text-muted mt-1 text-[0.9rem]">
                      <RichText>{item.explain}</RichText>
                    </p>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  onClick={() => {
                    setAttemptSeed(attemptSeed + 1);
                    setAnswers({});
                    setWrongIds([]);
                    setQuestionIndex(0);
                    setPhase('running');
                  }}
                >
                  Try again →
                </Button>
                <ButtonLink href={`/learning/${chapter.path}`} variant="ghost">
                  Back to the lessons
                </ButtonLink>
              </div>
            </>
          )}
        </div>
      </PageShell>
    );
  }

  // --------------------------------------------------------------- running

  const answeredCount = items.filter((item) => isAnswered(answers[item.id])).length;
  const allAnswered = answeredCount === items.length;

  const current = items[questionIndex];
  const onLast = questionIndex === items.length - 1;
  const currentAnswered = current !== undefined && isAnswered(answers[current.id]);

  const submit = () => {
    const wrong = items.filter((item) => !isCorrect(item, answers[item.id])).map((item) => item.id);
    setWrongIds(wrong);
    recordTestAttempt(chapterPath, {
      at: Date.now(),
      correct: items.length - wrong.length,
      total: items.length,
      wrongIds: wrong,
    });
    setPhase('result');
    window.scrollTo({ top: 0 });
  };

  return (
    <PageShell>
      <Eyebrow>Chapter {chapter.number} test</Eyebrow>
      <PageTitle>{chapter.title}</PageTitle>

      <div className="border-line bg-surface sticky top-14 z-20 -mx-5 mb-6 flex items-center gap-3 border-y px-5 py-2.5 sm:-mx-7 sm:px-7">
        <ProgressBar done={answeredCount} total={items.length} width={16} />
        <span className="text-muted font-mono text-[11px] tabular-nums">
          {answeredCount} of {items.length} answered
        </span>
      </div>

      {current ? (
        <TestItemCard
          key={current.id}
          item={current}
          index={questionIndex}
          total={items.length}
          value={answers[current.id]}
          onChange={(value) => setAnswers({ ...answers, [current.id]: value })}
        />
      ) : null}

      <div className="border-line mt-8 flex flex-wrap items-center gap-3 border-t pt-6">
        <Button
          variant="ghost"
          onClick={() => setQuestionIndex(questionIndex - 1)}
          disabled={questionIndex === 0}
        >
          ← Back
        </Button>

        <span className="flex-1" />

        <div className="flex flex-col items-end gap-1.5">
          {onLast ? (
            <Button onClick={submit} disabled={!allAnswered}>
              Submit answers
            </Button>
          ) : (
            <Button onClick={() => setQuestionIndex(questionIndex + 1)} disabled={!currentAnswered}>
              Next question →
            </Button>
          )}
          {!currentAnswered ? (
            <span className="text-faint font-mono text-[10.5px]">
              {current?.kind === 'command'
                ? 'Type an answer to carry on.'
                : 'Choose an answer to carry on.'}
            </span>
          ) : null}
        </div>
      </div>
    </PageShell>
  );
}

function TestItemCard({
  item,
  index,
  total,
  value,
  onChange,
}: {
  item: TestItem;
  index: number;
  total: number;
  value: string | number | undefined;
  onChange: (value: string | number) => void;
}) {
  return (
    <div className="border-line bg-surface rounded border p-5">
      <p className="text-faint mb-2 font-mono text-[10px] uppercase tracking-[0.1em]">
        Question {index + 1} of {total} ·{' '}
        {item.kind === 'command' ? 'Type the command' : 'Choose one'}
      </p>
      <p className="prose-lesson text-fg mb-4 text-[1.03rem]">
        <RichText>{item.kind === 'command' ? item.prompt : item.question}</RichText>
      </p>

      {item.kind === 'command' ? (
        <div className="border-line bg-term-bg flex items-center gap-2 rounded-sm border px-3">
          <span className="text-term-dim shrink-0 font-mono text-[13px]" aria-hidden>
            $
          </span>
          <input
            value={typeof value === 'string' ? value : ''}
            onChange={(event) => onChange(event.target.value)}
            className="text-term-fg caret-term-fg min-w-0 flex-1 bg-transparent py-2.5 font-mono text-[13.5px] outline-none"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            aria-label={`Answer for question ${index + 1}`}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-2" role="group">
          {item.options.map((option, optionIndex) => (
            <button
              key={optionIndex}
              type="button"
              onClick={() => onChange(optionIndex)}
              aria-pressed={value === optionIndex}
              className={`flex items-baseline gap-2.5 rounded-sm border px-3 py-2.5 text-left font-serif text-[0.97rem] ${
                value === optionIndex ? 'border-accent bg-inset' : 'border-line hover:border-accent'
              } text-fg`}
            >
              <span className="text-faint shrink-0 font-mono text-[11px]">
                {String.fromCharCode(97 + optionIndex)})
              </span>
              <span>
                <RichText>{option}</RichText>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
