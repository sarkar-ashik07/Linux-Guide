/**
 * The lesson content model.
 *
 * Prose is authored as typed blocks rather than markup for two reasons:
 * strings stay extractable for translation, and the renderer can never receive
 * arbitrary HTML from content. Inline emphasis uses a tiny, translator-safe
 * convention documented on {@link RichText}.
 */

import type { Shell } from '@linuxguide/vsh';

/**
 * A string with two inline conventions, both safe for translators to carry
 * across:
 *
 * - `` `code` `` renders as inline code
 * - `**bold**` renders as emphasis
 *
 * Everything else is literal text. No HTML is ever interpreted.
 */
export type RichText = string;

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
// Practice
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
}

/**
 * One goal inside a sandbox task.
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

export interface TerminalTask {
  brief: RichText;
  /** Starting directory, if the task should not begin at home. */
  cwd?: string;
  objectives: Objective[];
  /**
   * Commands that satisfy every objective, run in order. Used by CI to prove
   * the task is completable, and never shown to the learner.
   */
  solution: string[];
}

export interface QuizQuestion {
  id: string;
  question: RichText;
  options: RichText[];
  /** Index into `options`. */
  answer: number;
  explain: RichText;
}

// ---------------------------------------------------------------------------
// Lesson
// ---------------------------------------------------------------------------

export interface LessonSeo {
  /** Meta description. Search results truncate near 160 characters. */
  description: string;
  keywords: string[];
}

export interface Lesson {
  /** Stable identifier, `PP-NNN`, e.g. `00-010`. Never reused or reordered. */
  id: string;
  /** URL segment. Changing this breaks links, so treat it as permanent. */
  slug: string;
  phase: number;
  title: string;
  tagline: RichText;
  estimatedMinutes: number;
  /** Lesson ids that must be completed first. */
  prerequisites: string[];
  /** Concrete capabilities, shown before the lesson and used in metadata. */
  outcomes: RichText[];
  body: ProseBlock[];
  commands: CommandReference[];
  drills: Drill[];
  terminal?: TerminalTask;
  quiz: QuizQuestion[];
  /** The task to perform on the learner's own machine. */
  realMachineLab: RichText;
  seo: LessonSeo;
}

export interface Phase {
  number: number;
  slug: string;
  title: string;
  blurb: RichText;
  /** What this phase is for, in the learner's terms. */
  goal: RichText;
  /** Why a security-track learner should care. Omitted where it would be forced. */
  securityAngle?: RichText;
}
