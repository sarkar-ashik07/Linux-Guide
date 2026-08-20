'use client';

/**
 * Progress state for the whole app.
 *
 * Loaded from storage after mount, never during render, so the server and the
 * first client paint always agree. Anything that displays progress must respect
 * `hydrated` or it will flash the wrong state on load.
 */

import {
  ALL_LESSONS,
  buildOutline,
  findNextUp,
  getLessonByPath,
  type ContentPath,
  type CourseNode,
  type LessonStep,
  type NextUp,
  type ProgressLookup,
} from '@linuxguide/curriculum';
import { COURSES } from '@linuxguide/curriculum';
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
  emptyTestProgress,
  type LessonProgress,
  type ProgressState,
  type ReviewItem,
  type TestAttempt,
  type TestProgress,
} from './types';

interface ProgressContextValue {
  state: ProgressState;
  /** False until storage has been read. Render neutral UI while false. */
  hydrated: boolean;
  lessonProgress: (path: ContentPath) => LessonProgress;
  testProgress: (path: ContentPath) => TestProgress;
  isLessonComplete: (path: ContentPath) => boolean;
  /** Marks a lesson finished outright. Python only — see the implementation. */
  completeLesson: (path: ContentPath) => void;
  completedCount: number;
  /** The whole programme with lock states resolved. Drives the sidebar. */
  outline: CourseNode[];
  nextUp: NextUp;
  dueReviews: ReviewItem[];
  recordDrill: (path: ContentPath, drillId: string, answer: string) => void;
  recordQuiz: (path: ContentPath, questionId: string) => void;
  recordObjective: (path: ContentPath, objectiveId: string) => void;
  recordStep: (path: ContentPath, step: LessonStep) => void;
  recordTestAttempt: (path: ContentPath, attempt: TestAttempt) => void;
  passReview: (item: ReviewItem) => void;
  failReview: (item: ReviewItem) => void;
  reset: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

/**
 * Whether every checkable item in a lesson has been passed.
 *
 * Derived from the content rather than stored, so it cannot drift: adding a
 * drill to a published lesson correctly un-completes it for everyone.
 *
 * The recap step is deliberately not required. It is a screen to read, not an
 * exercise, and gating completion on reaching it would mark a learner who did
 * every drill and closed the tab as unfinished.
 */
function computeComplete(path: ContentPath, progress: LessonProgress): boolean {
  const lesson = getLessonByPath(path);
  if (!lesson) return false;

  const drillsDone = lesson.drills.every((drill) => progress.drills[drill.id] !== undefined);
  const quizDone = lesson.quiz.every((question) => progress.quiz[question.id] === true);
  const objectivesDone =
    lesson.lab?.objectives.every((objective) => progress.objectives[objective.id] === true) ?? true;

  return drillsDone && quizDone && objectivesDone;
}

function hasStarted(progress: LessonProgress | undefined): boolean {
  if (!progress) return false;
  return (
    progress.lastStep !== undefined ||
    Object.keys(progress.drills).length > 0 ||
    Object.keys(progress.quiz).length > 0 ||
    Object.keys(progress.objectives).length > 0
  );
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
      path: ContentPath,
      mutate: (progress: LessonProgress) => LessonProgress,
      extra?: (draft: ProgressState) => ProgressState,
    ) => {
      update((current) => {
        const existing = current.lessons[path] ?? emptyLessonProgress();
        const next = mutate(existing);
        const wasComplete = existing.completedAt !== undefined;
        const nowComplete = computeComplete(path, next);

        const stamped: LessonProgress =
          nowComplete && !wasComplete ? { ...next, completedAt: Date.now() } : next;

        let draft: ProgressState = {
          ...current,
          lessons: { ...current.lessons, [path]: stamped },
        };

        // A streak marks days the learner finished something, not days they
        // opened the app.
        if (nowComplete && !wasComplete) {
          draft = { ...draft, streak: advanceStreak(draft.streak, Date.now()) };
        }
        return extra ? extra(draft) : draft;
      });
    },
    [update],
  );

  /**
   * Marks a lesson finished outright.
   *
   * The other courses never need this: `computeComplete` works out completion
   * from the six steps a lesson has, and every recorded drill or quiz answer
   * nudges it. A Python lesson has no fixed steps — it is an authored block
   * array whose length differs per lesson — so completion is a fact the runner
   * knows and this store does not. It reports it once, on the last screen.
   */
  const completeLesson = useCallback(
    (path: ContentPath) => {
      update((current) => {
        const existing = current.lessons[path] ?? emptyLessonProgress();
        if (existing.completedAt !== undefined) return current;
        return {
          ...current,
          lessons: { ...current.lessons, [path]: { ...existing, completedAt: Date.now() } },
          streak: advanceStreak(current.streak, Date.now()),
        };
      });
    },
    [update],
  );

  const recordDrill = useCallback(
    (path: ContentPath, drillId: string, answer: string) => {
      touchLesson(
        path,
        (progress) => ({
          ...progress,
          drills: { ...progress.drills, [drillId]: { answer, at: Date.now() } },
        }),
        (draft) => {
          const key = reviewKey(path, drillId);
          if (draft.reviews[key]) return draft;
          return {
            ...draft,
            reviews: {
              ...draft.reviews,
              [key]: scheduleFirstReview(path, drillId, Date.now()),
            },
          };
        },
      );
    },
    [touchLesson],
  );

  const recordQuiz = useCallback(
    (path: ContentPath, questionId: string) => {
      touchLesson(path, (progress) => ({
        ...progress,
        quiz: { ...progress.quiz, [questionId]: true },
      }));
    },
    [touchLesson],
  );

  const recordObjective = useCallback(
    (path: ContentPath, objectiveId: string) => {
      touchLesson(path, (progress) => ({
        ...progress,
        objectives: { ...progress.objectives, [objectiveId]: true },
      }));
    },
    [touchLesson],
  );

  const recordStep = useCallback(
    (path: ContentPath, step: LessonStep) => {
      touchLesson(path, (progress) =>
        progress.lastStep === step ? progress : { ...progress, lastStep: step },
      );
    },
    [touchLesson],
  );

  const recordTestAttempt = useCallback(
    (path: ContentPath, attempt: TestAttempt) => {
      const passed = attempt.correct === attempt.total;
      update((current) => {
        const existing = current.tests[path] ?? emptyTestProgress();
        const next: TestProgress = {
          attempts: existing.attempts + 1,
          lastAttempt: attempt,
          // Kept once earned: a later practice run that goes badly must not
          // re-lock a chapter the learner has already moved past.
          ...(existing.passedAt !== undefined
            ? { passedAt: existing.passedAt }
            : passed
              ? { passedAt: Date.now() }
              : {}),
        };

        const draft: ProgressState = { ...current, tests: { ...current.tests, [path]: next } };
        return passed && existing.passedAt === undefined
          ? { ...draft, streak: advanceStreak(draft.streak, Date.now()) }
          : draft;
      });
    },
    [update],
  );

  const passReview = useCallback(
    (item: ReviewItem) => {
      update((current) => ({
        ...current,
        reviews: {
          ...current.reviews,
          [reviewKey(item.lessonPath, item.drillId)]: promote(item, Date.now()),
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
          [reviewKey(item.lessonPath, item.drillId)]: demote(item, Date.now()),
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
    const lessonProgress = (path: ContentPath) => state.lessons[path] ?? emptyLessonProgress();
    const testProgress = (path: ContentPath) => state.tests[path] ?? emptyTestProgress();
    const isLessonComplete = (path: ContentPath) => state.lessons[path]?.completedAt !== undefined;

    /*
     * Before storage is read, report an untouched learner rather than the empty
     * state. Both look the same here, but being explicit keeps the sidebar from
     * briefly rendering everything as locked and then unlocking it.
     */
    const lookup: ProgressLookup = {
      isLessonComplete: (path) => hydrated && isLessonComplete(path),
      isLessonStarted: (path) => hydrated && hasStarted(state.lessons[path]),
      isTestPassed: (path) => hydrated && state.tests[path]?.passedAt !== undefined,
    };

    return {
      state,
      hydrated,
      lessonProgress,
      testProgress,
      isLessonComplete,
      completeLesson,
      completedCount: ALL_LESSONS.filter((lesson) => isLessonComplete(lesson.path)).length,
      outline: buildOutline(COURSES, lookup),
      nextUp: findNextUp(COURSES, lookup),
      // Computed at render time from Date.now(); reviews become due while the
      // tab is open without needing a timer.
      dueReviews: hydrated ? dueItems(state.reviews, Date.now()) : [],
      recordDrill,
      recordQuiz,
      recordObjective,
      recordStep,
      recordTestAttempt,
      passReview,
      failReview,
      reset,
    };
  }, [
    state,
    hydrated,
    completeLesson,
    recordDrill,
    recordQuiz,
    recordObjective,
    recordStep,
    recordTestAttempt,
    passReview,
    failReview,
    reset,
  ]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside a ProgressProvider');
  return context;
}
