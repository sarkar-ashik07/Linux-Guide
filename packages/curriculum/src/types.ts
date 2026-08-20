/**
 * The content model.
 *
 * Four levels, and nothing else: **course → chapter → lesson → step**.
 *
 * The model separates what an author *writes* from what the app *reads*. An
 * author writes {@link LessonInput}: title, prose, drills, quiz. The registry
 * resolves that into {@link Lesson}, filling in the position-derived fields —
 * number, path, parent slugs — that would otherwise have to be typed by hand
 * and kept in sync forever.
 *
 * The rule behind the split: **anything derivable is never authored.** Lesson
 * order comes from array position, not a number field. Identity comes from the
 * slug path, not a hand-assigned id. Adding a lesson in the middle of a chapter
 * renumbers everything after it automatically, because nothing was numbered.
 *
 * Prose is typed blocks rather than markup so the renderer can never receive
 * arbitrary HTML from content, and so strings stay extractable for translation.
 */

import type { Shell } from '@linuxguide/vsh';

/**
 * A string with two inline conventions, both safe for a translator to carry
 * across:
 *
 * - `` `code` `` renders as inline code
 * - `**bold**` renders as emphasis
 *
 * Everything else is literal text. No HTML is ever interpreted.
 */
export type RichText = string;

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------

/**
 * The six steps of a lesson, in the order a learner meets them.
 *
 * This array is the single source of truth for lesson shape. The runner walks
 * it, progress is keyed by it, and the sidebar counts it — so adding a step
 * means changing this one line, not six components.
 */
export const LESSON_STEPS = ['learn', 'commands', 'drill', 'lab', 'quiz', 'recap'] as const;

export type LessonStep = (typeof LESSON_STEPS)[number];

/**
 * What each step is called in front of a learner.
 *
 * Deliberately plain words. The step ids above are for code; these are the
 * only strings a student ever sees, and they must mean something to someone
 * who has never opened a terminal.
 */
export const LESSON_STEP_LABELS: Record<LessonStep, string> = {
  learn: 'Learn',
  commands: 'Commands',
  drill: 'Practice',
  lab: 'Try it',
  quiz: 'Check',
  recap: 'Recap',
};

/** One line of guidance shown under the step name, in the same plain voice. */
export const LESSON_STEP_HINTS: Record<LessonStep, string> = {
  learn: 'Read this first.',
  commands: 'The commands you just met.',
  drill: 'Type each command yourself.',
  lab: 'Use a real terminal. Nothing here can break.',
  quiz: 'Answer a few questions.',
  recap: 'What you learned, and what to do next.',
};

/**
 * The words above are the shell's. A database has none of them.
 *
 * Only the steps whose wording is actually about a terminal are overridden, so
 * a course in a new medium says what it means without restating the four steps
 * that were never medium-specific in the first place.
 */
const SQL_STEP_LABELS: Partial<Record<LessonStep, string>> = {
  commands: 'Syntax',
};

const SQL_STEP_HINTS: Partial<Record<LessonStep, string>> = {
  commands: 'The SQL you just met.',
  drill: 'Write each query yourself.',
  lab: 'Use a real database. Nothing here can break.',
};

/** What each step is called, in the medium this course is taught in. */
export function stepLabelsFor(environment: LessonEnvironment): Record<LessonStep, string> {
  return environment === 'sql' ? { ...LESSON_STEP_LABELS, ...SQL_STEP_LABELS } : LESSON_STEP_LABELS;
}

export function stepHintsFor(environment: LessonEnvironment): Record<LessonStep, string> {
  return environment === 'sql' ? { ...LESSON_STEP_HINTS, ...SQL_STEP_HINTS } : LESSON_STEP_HINTS;
}

// ---------------------------------------------------------------------------
// Prose
// ---------------------------------------------------------------------------

export type ProseBlock =
  | { type: 'paragraph'; text: RichText }
  | { type: 'heading'; text: RichText }
  | { type: 'list'; ordered?: boolean; items: RichText[] }
  | { type: 'note'; text: RichText }
  | { type: 'warning'; text: RichText }
  | { type: 'terminal'; caption?: RichText; lines: string[] }
  | { type: 'table'; headers: RichText[]; rows: RichText[][] };

// ---------------------------------------------------------------------------
// Exercises
// ---------------------------------------------------------------------------

export interface CommandReference {
  command: string;
  description: RichText;
}

/**
 * A typed-command exercise.
 *
 * `accept` holds regular-expression sources matched case-sensitively against
 * the learner's whitespace-normalised input — because `ls -a` and `ls -A` are
 * genuinely different commands. `answer` is the canonical solution, and CI
 * proves it satisfies `accept`: a drill whose own answer would be marked wrong
 * is a production bug.
 *
 * `reject` holds inputs that must NOT pass, which stops an over-broad pattern
 * from silently accepting anything.
 */
export interface Drill {
  id: string;
  prompt: RichText;
  answer: string;
  accept: string[];
  reject: string[];
  hint?: RichText;
  explain: RichText;
}

export interface ObjectiveContext {
  /** The command line just submitted, trimmed. */
  line: string;
  /** The live sandbox, so a check can inspect real filesystem state. */
  shell: Shell;
  /** stdout of the command, with ANSI colour removed. */
  output: string;
  /**
   * stderr, with ANSI colour removed.
   *
   * Separate from `output` because error messages are teachable material: a
   * beginner has to meet "command not found" on purpose, in a safe place,
   * before they meet it by accident.
   */
  errorOutput: string;
}

// ---------------------------------------------------------------------------
// The SQL lab context
// ---------------------------------------------------------------------------

/*
 * A second course is coming that has no shell, so a lab can no longer assume
 * one. The three interfaces below describe the little a SQL objective needs
 * from a database, and they are declared **here** rather than imported from the
 * engine package on purpose.
 *
 * It is the same argument as `ProgressLookup` in `navigation.ts` being an
 * interface rather than a concrete state object: the curriculum states what it
 * needs, the engine satisfies it structurally, and neither package has to know
 * the other exists. `curriculum` therefore never imports the SQL engine, the
 * two build in either order, and a test can pass a fake.
 */

export interface QueryResult {
  columns: string[];
  rows: unknown[][];
  /** Rows changed by INSERT, UPDATE or DELETE. */
  changes: number;
  /** The database's own message, verbatim, or null when the query succeeded. */
  error: string | null;
}

/** The little a SQL objective needs from a database. The engine satisfies this. */
export interface QueryEngine {
  exec: (sql: string) => QueryResult;
}

export interface SqlObjectiveContext {
  /** The statement just submitted, trimmed. */
  statement: string;
  /** Its result. */
  result: QueryResult;
  /** The live database, so a check can inspect real state. */
  db: QueryEngine;
}

// ---------------------------------------------------------------------------
// Labs
// ---------------------------------------------------------------------------

/*
 * Everything from here down is generic over the lab context, and the default
 * is what makes that free: `Lab` still means `Lab<ObjectiveContext>`, so every
 * shell lesson ever written compiles untouched.
 *
 * A discriminated union was considered and rejected. It would have broken the
 * `({ shell }) => …` signature in nine authored chapters for no gain, and the
 * two contexts have nothing in common to discriminate on.
 */

/**
 * One goal inside a lab.
 *
 * Checks should assert on **state** wherever possible — that the file really is
 * executable, that the row really was deleted — rather than on the text the
 * learner typed. Matching commands teaches copying; matching outcomes teaches
 * the subject.
 */
export interface Objective<C = ObjectiveContext> {
  id: string;
  text: RichText;
  check: (context: C) => boolean;
}

/** The sandbox half of a lesson: a real prompt with goals to reach. */
export interface Lab<C = ObjectiveContext> {
  brief: RichText;
  /**
   * Starting directory, if the task should not begin at home.
   *
   * Shell labs only. A SQL lab has no working directory, and its schema
   * rejects the field rather than letting it sit there meaning nothing.
   */
  cwd?: string;
  objectives: Objective<C>[];
  /**
   * Input that satisfies every objective, run in order — command lines for a
   * shell lab, statements for a SQL one. Used by CI to prove the lab is
   * completable, and never shown to the learner.
   */
  solution: string[];
  /**
   * Set when the solution deliberately contains a failing line.
   *
   * CI otherwise requires every solution line to succeed, because a solution
   * that errors would teach the wrong thing. A lesson *about* error messages is
   * the one legitimate exception, and it has to say so out loud.
   */
  solutionMayFail?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: RichText;
  options: RichText[];
  /** Index into `options`. */
  answer: number;
  explain: RichText;
}

/** The closing screen of a lesson. */
export interface Recap {
  /** What the learner can now do, in plain words. One line each. */
  points: RichText[];
  /** The task to repeat on their own machine. The sandbox is only a rehearsal. */
  homework: RichText;
}

// ---------------------------------------------------------------------------
// Chapter test
// ---------------------------------------------------------------------------

/**
 * One question in a chapter test.
 *
 * A test mixes recall (`quiz`) with production (`command`), because recognising
 * an answer and typing it are different skills, and only the second one is the
 * point of this course.
 */
export type TestItem = ({ kind: 'quiz' } & QuizQuestion) | ({ kind: 'command' } & Drill);

/**
 * The gate at the end of a chapter.
 *
 * Authored separately from the lessons rather than assembled from their drills,
 * and that is a teaching decision, not a technical one: a test made of
 * questions the learner has already answered measures memory of this app, not
 * knowledge of Linux. Test items must ask the same ideas a different way.
 *
 * There is no pass mark field. Every answer must be right — see
 * {@link ChapterTestResult}.
 */
export interface ChapterTestInput<C = ObjectiveContext> {
  items: TestItem[];
  /**
   * A closed-book lab the learner must complete to pass.
   *
   * Required, because a test made only of questions measures recall and this
   * course claims to teach capability. Without it a learner can pass every
   * chapter having never successfully run a command.
   *
   * Unlike a lesson lab there is no brief telling them how — the goals are
   * stated and the doing is theirs.
   */
  lab: Lab<C>;
}

// ---------------------------------------------------------------------------
// Milestone exam
// ---------------------------------------------------------------------------

/**
 * The gate at the end of a run of chapters.
 *
 * A chapter test asks "did this chapter land?". A milestone asks the question
 * that actually matters: **is any of it still there a few hours later, and can
 * you use two chapters at once?** Passing three chapter tests one after another
 * proves only that each was fresh when it was taken.
 *
 * So every item here should need more than one chapter to answer. An item that
 * a single chapter could have asked belongs in that chapter's test instead.
 *
 * Attached to the chapter it follows, and it covers every chapter since the
 * previous milestone — which is derived from position, never authored. The bar
 * is the same as a chapter test: everything right, unlimited retakes.
 */
export interface MilestoneInput<C = ObjectiveContext> {
  /** Shown as the page title. Plain words, not "Assessment 1". */
  title: string;
  /** One plain paragraph: what it covers, and why it exists. */
  intro: RichText;
  items: TestItem[];
  /** Required, and for the same reason a chapter test's is. */
  lab: Lab<C>;
}

// ---------------------------------------------------------------------------
// Authored shapes — what a content file exports
// ---------------------------------------------------------------------------

/** Optional, because the registry derives a usable fallback from the lesson. */
export interface LessonSeo {
  /** Meta description. Search results truncate near 160 characters. */
  description: string;
  keywords: string[];
}

/**
 * A lesson as written in a content file.
 *
 * Note what is absent: no id, no number, no chapter reference, no prerequisite
 * list. All four are derived from where the file sits in its chapter's array.
 */
export interface LessonInput<C = ObjectiveContext> {
  /** URL segment, unique within its chapter. Permanent once published. */
  slug: string;
  title: string;
  /** One plain sentence. Shown in lists and used as the SEO fallback. */
  summary: RichText;
  minutes: number;
  /** "What you will learn" — three plain lines, shown before the lesson. */
  objectives: RichText[];
  /** Step 1. The explanation, with no exercises mixed in. */
  read: ProseBlock[];
  /** Step 2. The commands introduced above, as a reference table. */
  commands: CommandReference[];
  /** Step 3. Typed drills, shown one at a time. */
  drills: Drill[];
  /** Step 4. Optional — not every lesson needs a sandbox. */
  lab?: Lab<C>;
  /** Step 5. */
  quiz: QuizQuestion[];
  /** Step 6. */
  recap: Recap;
  /** Overrides the derived metadata when a lesson deserves better wording. */
  seo?: LessonSeo;
}

/** A chapter as written in its folder's index file. */
export interface ChapterInput<C = ObjectiveContext> {
  slug: string;
  title: string;
  /** "By the end of this chapter you will be able to…" — one plain sentence. */
  goal: RichText;
  /** A short plain paragraph shown on the chapter page. */
  intro: RichText;
  lessons: LessonInput<C>[];
  test: ChapterTestInput<C>;
  /**
   * A cumulative exam sitting after this chapter's test.
   *
   * Optional and rare — most chapters do not end a run. The chapter after one
   * stays locked until it is passed, so adding a milestone is a decision about
   * the shape of the programme, not about this chapter.
   */
  milestone?: MilestoneInput<C>;
}

export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';

/**
 * The sequence a course belongs to.
 *
 * Kebab-case, and shared by every course that builds on the one before it.
 * See {@link CourseInput.track}.
 */
export type TrackId = string;

/**
 * What a course's practice runs against.
 *
 * A course teaches in one medium, and the medium decides which console the
 * lesson runner docks beside the page and what the steps are called. Authored
 * on the course rather than derived, because nothing at run time can tell:
 * a lab's context is a *type*, and types are erased before the app starts.
 *
 * Adding a medium is a new engine and a new console, never a new branch inside
 * an existing one — the two sides share the scoring and the locking, and
 * nothing else.
 */
export type LessonEnvironment = 'shell' | 'sql';

/** A course as written in its folder's course file. */
export interface CourseInput<C = ObjectiveContext> {
  slug: string;
  title: string;
  /** One plain sentence: who this is for and where it takes them. */
  subtitle: RichText;
  level: CourseLevel;
  description: RichText;
  /**
   * The medium this course is practised in. Defaults to `shell`.
   *
   * Every course written before this existed is a shell course, so the default
   * keeps them all correct without a line being edited.
   */
  environment?: LessonEnvironment;
  /**
   * The sequence this course sits in. Omit and it joins the default line.
   *
   * A course requires the previous course **in its own track** — so a second
   * subject can start from zero instead of waiting behind an unrelated one.
   * The programme is still linear, it is just linear per track: no cycles, no
   * unreachable branches, and never four possible next things inside a track.
   *
   * Courses without a track behave exactly as they did before tracks existed.
   */
  track?: TrackId;
  chapters: ChapterInput<C>[];
}

// ---------------------------------------------------------------------------
// Resolved shapes — what the app reads
// ---------------------------------------------------------------------------

/**
 * A slash-joined identity, e.g. `linux-basics/getting-started/the-prompt`.
 *
 * Doubles as the URL path and as the key under which progress is stored, so
 * there is exactly one name for a thing across the whole system. The cost is
 * that renaming a published slug orphans that item's saved progress, which is
 * why slugs are documented as permanent.
 */
export type ContentPath = string;

export interface Lesson<C = ObjectiveContext> extends LessonInput<C> {
  path: ContentPath;
  /** 1-based position within its chapter. Derived, never authored. */
  number: number;
  courseSlug: string;
  chapterSlug: string;
  /** Always present after resolution, derived when not authored. */
  seo: LessonSeo;
}

export interface ChapterTest<C = ObjectiveContext> extends ChapterTestInput<C> {
  path: ContentPath;
  courseSlug: string;
  chapterSlug: string;
}

export interface Milestone<C = ObjectiveContext> extends MilestoneInput<C> {
  path: ContentPath;
  courseSlug: string;
  chapterSlug: string;
  /** 1-based position among this course's milestones. Derived. */
  number: number;
  /**
   * The chapters this exam draws on: everything since the previous milestone,
   * up to and including its own chapter. Derived from position, so inserting a
   * chapter widens the exam's coverage without anything being edited.
   *
   * Held as paths rather than chapters, so the object graph stays acyclic —
   * a chapter owns its milestone, and the milestone would otherwise own it back.
   */
  covers: ContentPath[];
}

export interface Chapter<C = ObjectiveContext> extends Omit<
  ChapterInput<C>,
  'lessons' | 'test' | 'milestone'
> {
  path: ContentPath;
  /** 1-based position within its course. */
  number: number;
  courseSlug: string;
  lessons: Lesson<C>[];
  test: ChapterTest<C>;
  milestone?: Milestone<C>;
  /** Sum of its lessons' minutes, plus an allowance for the test. */
  minutes: number;
}

export interface Course<C = ObjectiveContext> extends Omit<
  CourseInput<C>,
  'chapters' | 'environment'
> {
  path: ContentPath;
  /** Always present after resolution: `shell` when the author left it out. */
  environment: LessonEnvironment;
  /**
   * 1-based position **within its track**.
   *
   * With one track — which is every course written so far — this is position in
   * the programme, unchanged. With two, each track counts from one, because a
   * course that requires nothing should not be labelled "Course 2".
   */
  number: number;
  chapters: Chapter<C>[];
  /**
   * The course that must be finished first — the previous one in the same
   * track, always. Derived from order so the programme cannot grow a tangled
   * dependency graph.
   */
  requires?: string;
  lessonCount: number;
  minutes: number;
}
