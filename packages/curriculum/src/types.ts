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

/**
 * One goal inside a lab.
 *
 * Checks should assert on **state** wherever possible — that the file really is
 * executable — rather than on the text the learner typed. Matching commands
 * teaches copying; matching outcomes teaches Linux.
 */
export interface Objective {
  id: string;
  text: RichText;
  check: (context: ObjectiveContext) => boolean;
}

/** The sandbox half of a lesson: a real prompt with goals to reach. */
export interface Lab {
  brief: RichText;
  /** Starting directory, if the task should not begin at home. */
  cwd?: string;
  objectives: Objective[];
  /**
   * Commands that satisfy every objective, run in order. Used by CI to prove
   * the lab is completable, and never shown to the learner.
   */
  solution: string[];
  /**
   * Set when the solution deliberately contains a failing command.
   *
   * CI otherwise requires every solution command to succeed, because a
   * solution that errors would teach the wrong thing. A lesson *about* error
   * messages is the one legitimate exception, and it has to say so out loud.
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
export interface ChapterTestInput {
  items: TestItem[];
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
export interface LessonInput {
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
  lab?: Lab;
  /** Step 5. */
  quiz: QuizQuestion[];
  /** Step 6. */
  recap: Recap;
  /** Overrides the derived metadata when a lesson deserves better wording. */
  seo?: LessonSeo;
}

/** A chapter as written in its folder's index file. */
export interface ChapterInput {
  slug: string;
  title: string;
  /** "By the end of this chapter you will be able to…" — one plain sentence. */
  goal: RichText;
  /** A short plain paragraph shown on the chapter page. */
  intro: RichText;
  lessons: LessonInput[];
  test: ChapterTestInput;
}

export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';

/** A course as written in its folder's course file. */
export interface CourseInput {
  slug: string;
  title: string;
  /** One plain sentence: who this is for and where it takes them. */
  subtitle: RichText;
  level: CourseLevel;
  description: RichText;
  chapters: ChapterInput[];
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

export interface Lesson extends LessonInput {
  path: ContentPath;
  /** 1-based position within its chapter. Derived, never authored. */
  number: number;
  courseSlug: string;
  chapterSlug: string;
  /** Always present after resolution, derived when not authored. */
  seo: LessonSeo;
}

export interface ChapterTest extends ChapterTestInput {
  path: ContentPath;
  courseSlug: string;
  chapterSlug: string;
}

export interface Chapter extends Omit<ChapterInput, 'lessons' | 'test'> {
  path: ContentPath;
  /** 1-based position within its course. */
  number: number;
  courseSlug: string;
  lessons: Lesson[];
  test: ChapterTest;
  /** Sum of its lessons' minutes, plus an allowance for the test. */
  minutes: number;
}

export interface Course extends Omit<CourseInput, 'chapters'> {
  path: ContentPath;
  /** 1-based position in the programme. */
  number: number;
  chapters: Chapter[];
  /**
   * The course that must be finished first — the previous one, always.
   * Derived from order so the programme cannot grow a tangled dependency graph.
   */
  requires?: string;
  lessonCount: number;
  minutes: number;
}
