'use client';

/**
 * Progress state for the whole app.
 *
 * Loaded from storage after mount, never during render, so the server and the
 * first client paint always agree. Anything that displays progress must respect
 * `hydrated` or it will flash the wrong state on load.
 */

import { LESSONS, getLesson } from '@linuxguide/curriculum';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createProgressRepository, type ProgressRepository } from './repository';
import { advanceStreak, demote, dueItems, promote, reviewKey, scheduleFirstReview } from './srs';
import {
  createEmptyProgress,
  emptyLessonProgress,
  type LessonProgress,
  type ProgressState,
  type ReviewItem,
} from './types';

interface ProgressContextValue {
  state: ProgressState;
  /** False until storage has been read. Render neutral UI while false. */
  hydrated: boolean;
  lessonProgress: (lessonId: string) => LessonProgress;
  isLessonComplete: (lessonId: string) => boolean;
  completedLessonIds: ReadonlySet<string>;
  dueReviews: ReviewItem[];
  recordDrill: (lessonId: string, drillId: string, answer: string) => void;
  recordQuiz: (lessonId: string, questionId: string) => void;
  recordObjective: (lessonId: string, objectiveId: string) => void;
  passReview: (item: ReviewItem) => void;
  failReview: (item: ReviewItem) => void;
  reset: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

/**
 * Whether every drill, quiz question and objective in a lesson has been passed.
 *
 * Derived rather than stored, so it cannot drift out of step with the content —
 * adding a drill to a published lesson correctly un-completes it.
 */
function computeComplete(lessonId: string, progress: LessonProgress): boolean {
  const lesson = getLesson(lessonId);
  if (!lesson) return false;

  const drillsDone = lesson.drills.every((drill) => progress.drills[drill.id] !== undefined);
  const quizDone = lesson.quiz.every((question) => progress.quiz[question.id] === true);
  const objectivesDone =
    lesson.terminal?.objectives.every((objective) => progress.objectives[objective.id] === true) ??
    true;

  return drillsDone && quizDone && objectivesDone;
}

export function ProgressProvider({
  children,
  repository,
}: {
  children: ReactNode;
  /** Injectable so tests can supply an in-memory implementation. */
  repository?: ProgressRepository;
}) {
  const repositoryRef = useRef<ProgressRepository | null>(repository ?? null);
  const [state, setState] = useState<ProgressState>(createEmptyProgress);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    repositoryRef.current ??= createProgressRepository();
    let cancelled = false;
    void repositoryRef.current.load().then((loaded) => {
      if (cancelled) return;
      setState(loaded);
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist after hydration only, so an empty initial state never overwrites a
  // real saved one during the first render pass.
  useEffect(() => {
    if (!hydrated) return;
    void repositoryRef.current?.save(state);
  }, [state, hydrated]);

  const update = useCallback((mutate: (draft: ProgressState) => ProgressState) => {
    setState((current) => mutate(current));
  }, []);

  const touchLesson = useCallback(
    (
      lessonId: string,
      mutate: (progress: LessonProgress) => LessonProgress,
      extra?: (draft: ProgressState, next: LessonProgress) => ProgressState,
    ) => {
      update((current) => {
        const existing = current.lessons[lessonId] ?? emptyLessonProgress();
        const next = mutate(existing);
        const wasComplete = existing.completedAt !== undefined;
        const nowComplete = computeComplete(lessonId, next);

        const stamped: LessonProgress =
          nowComplete && !wasComplete ? { ...next, completedAt: Date.now() } : next;

        let draft: ProgressState = {
          ...current,
          lessons: { ...current.lessons, [lessonId]: stamped },
        };

        // A streak marks days the learner finished something, not days they
        // opened the app.
        if (nowComplete && !wasComplete) {
          draft = { ...draft, streak: advanceStreak(draft.streak, Date.now()) };
        }
        return extra ? extra(draft, stamped) : draft;
      });
    },
    [update],
  );

  const recordDrill = useCallback(
    (lessonId: string, drillId: string, answer: string) => {
      touchLesson(
        lessonId,
        (progress) => ({
          ...progress,
          drills: { ...progress.drills, [drillId]: { answer, completedAt: Date.now() } },
        }),
        (draft) => {
          const key = reviewKey(lessonId, drillId);
          if (draft.reviews[key]) return draft;
          return {
            ...draft,
            reviews: {
              ...draft.reviews,
              [key]: scheduleFirstReview(lessonId, drillId, Date.now()),
            },
          };
        },
      );
    },
    [touchLesson],
  );

  const recordQuiz = useCallback(
    (lessonId: string, questionId: string) => {
      touchLesson(lessonId, (progress) => ({
        ...progress,
        quiz: { ...progress.quiz, [questionId]: true },
      }));
    },
    [touchLesson],
  );

  const recordObjective = useCallback(
    (lessonId: string, objectiveId: string) => {
      touchLesson(lessonId, (progress) => ({
        ...progress,
        objectives: { ...progress.objectives, [objectiveId]: true },
      }));
    },
    [touchLesson],
  );

  const passReview = useCallback(
    (item: ReviewItem) => {
      update((current) => ({
        ...current,
        reviews: {
          ...current.reviews,
          [reviewKey(item.lessonId, item.drillId)]: promote(item, Date.now()),
        },
      }));
    },
    [update],
  );

  const failReview = useCallback(
    (item: ReviewItem) => {
      update((current) => ({
        ...current,
        reviews: {
          ...current.reviews,
          [reviewKey(item.lessonId, item.drillId)]: demote(item, Date.now()),
        },
      }));
    },
    [update],
  );

  const reset = useCallback(() => {
    setState(createEmptyProgress());
    void repositoryRef.current?.clear();
  }, []);

  const value = useMemo<ProgressContextValue>(() => {
    const completedLessonIds = new Set(
      LESSONS.filter((lesson) => state.lessons[lesson.id]?.completedAt !== undefined).map(
        (lesson) => lesson.id,
      ),
    );

    return {
      state,
      hydrated,
      lessonProgress: (lessonId) => state.lessons[lessonId] ?? emptyLessonProgress(),
      isLessonComplete: (lessonId) => completedLessonIds.has(lessonId),
      completedLessonIds,
      // Computed at render time from Date.now(); reviews become due while the
      // tab is open without needing a timer.
      dueReviews: hydrated ? dueItems(state.reviews, Date.now()) : [],
      recordDrill,
      recordQuiz,
      recordObjective,
      passReview,
      failReview,
      reset,
    };
  }, [state, hydrated, recordDrill, recordQuiz, recordObjective, passReview, failReview, reset]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside a ProgressProvider');
  return context;
}
