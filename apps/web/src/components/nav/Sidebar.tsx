'use client';

import type { ChapterNode, MilestoneNode, PythonChapterNode, Status } from '@linuxguide/curriculum';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Fragment } from 'react';
import { usePythonOutline } from '@/lib/progress/python';
import { useProgress } from '@/lib/progress/store';

/**
 * The one place a learner can see where they are and what is next.
 *
 * Locked items are shown, not hidden. Hiding them makes the course look empty
 * and gives no sense of the road ahead; showing them with the reason they are
 * locked turns a dead end into an instruction.
 */

const STATUS_MARK: Record<Status, string> = {
  locked: '🔒',
  available: '○',
  'in-progress': '◐',
  complete: '✓',
};

const STATUS_CLASS: Record<Status, string> = {
  locked: 'text-faint',
  available: 'text-muted',
  'in-progress': 'text-accent',
  complete: 'text-pass',
};

/**
 * Defaulted to a no-op rather than left optional: passing `undefined` straight
 * through to a `Link`'s `onClick` is a type error under
 * `exactOptionalPropertyTypes`, and threading conditional spreads through six
 * links to avoid it would be noise.
 */
const NO_OP = () => undefined;

export function SidebarContent({ onNavigate = NO_OP }: { onNavigate?: () => void }) {
  const { outline, hydrated } = useProgress();
  const pathname = usePathname();

  /*
   * The course the learner is inside, if they are inside one.
   *
   * `/learning/sql-from-zero/asking-a-question/...` → `sql-from-zero`. On
   * `/learning` itself, and everywhere outside the course tree, this is
   * undefined and every course stays open.
   */
  const activeCourse = pathname.startsWith('/learning/') ? pathname.split('/')[2] : undefined;

  return (
    <nav aria-label="Course contents" className="flex flex-col gap-6 px-3 py-4">
      <ul className="flex flex-col gap-0.5">
        <NavLink
          href="/"
          label="Dashboard"
          icon="⌂"
          active={pathname === '/'}
          onClick={onNavigate}
        />
        <NavLink
          href="/learning"
          label="Learning"
          icon="▤"
          active={pathname.startsWith('/learning')}
          onClick={onNavigate}
        />
        <NavLink
          href="/practice"
          label="Practice"
          icon="⌨"
          active={pathname.startsWith('/practice')}
          onClick={onNavigate}
        />
      </ul>

      {outline.map((courseNode) => {
        /*
         * Only the course being studied shows its chapters.
         *
         * With one course the whole tree fitted on screen. With a second, an
         * open course pushed the other one's chapters out of sight, so the
         * learner scrolled past ten chapters they were not working on to reach
         * the one they were. A collapsed course keeps its title and its
         * progress count, so nothing disappears — it is one click away, which
         * is the same argument as showing locked items rather than hiding them.
         */
        const expanded = activeCourse === undefined || activeCourse === courseNode.course.slug;

        return (
          <div key={courseNode.course.slug}>
            <div className="mb-2 flex items-baseline justify-between gap-2 px-2">
              <Link
                href={`/learning/${courseNode.course.slug}`}
                onClick={onNavigate}
                className={`hover:text-accent font-mono text-[10px] font-bold uppercase tracking-[0.12em] ${
                  expanded ? 'text-muted' : 'text-faint'
                }`}
              >
                {courseNode.course.title}
              </Link>
              <span className="text-faint font-mono text-[10px] tabular-nums">
                {hydrated ? `${courseNode.chaptersComplete}/${courseNode.chapters.length}` : '—'}
              </span>
            </div>

            {expanded ? (
              <ul className="flex flex-col gap-0.5">
                {courseNode.chapters.map((chapterNode) => (
                  <Fragment key={chapterNode.chapter.path}>
                    <ChapterRow node={chapterNode} pathname={pathname} onNavigate={onNavigate} />
                    {/*
                      A sibling of the chapters, not a child of one. It examines
                      a run of them, and nesting it under the last chapter would
                      say something untrue about what it covers.
                    */}
                    {chapterNode.milestone ? (
                      <MilestoneRow
                        node={chapterNode.milestone}
                        pathname={pathname}
                        onNavigate={onNavigate}
                      />
                    ) : null}
                  </Fragment>
                ))}
              </ul>
            ) : null}
          </div>
        );
      })}

      <PythonSection
        expanded={activeCourse === undefined || activeCourse === 'python-from-zero'}
        pathname={pathname}
        onNavigate={onNavigate}
      />
    </nav>
  );
}

/**
 * The Python course, listed apart from the registry ones.
 *
 * It is not in `COURSE_INPUTS` yet — its lesson is a block array rather than
 * six steps — so it has no node in `outline`. Its lock states come from
 * `buildPythonOutline`, which applies the same rules from the same kind of
 * pure function, tested the same way.
 *
 * This block goes away when the course joins the registry and the loop above
 * picks it up like any other.
 */
function PythonSection({
  expanded,
  pathname,
  onNavigate,
}: {
  expanded: boolean;
  pathname: string;
  onNavigate: () => void;
}) {
  const { outline, hydrated } = usePythonOutline();
  const chaptersComplete = outline.filter((node) => node.status === 'complete').length;

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2 px-2">
        <Link
          href="/learning/python-from-zero"
          onClick={onNavigate}
          className={`hover:text-accent font-mono text-[10px] font-bold uppercase tracking-[0.12em] ${
            expanded ? 'text-muted' : 'text-faint'
          }`}
        >
          Python from Zero
        </Link>
        <span className="text-faint font-mono text-[10px] tabular-nums">
          {hydrated ? `${chaptersComplete}/18` : '—'}
        </span>
      </div>

      {expanded ? (
        <ul className="flex flex-col gap-0.5">
          {outline.map((node) => (
            <PythonChapterRow
              key={node.chapter.slug}
              node={node}
              hydrated={hydrated}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/**
 * One Python chapter, drawn exactly as {@link ChapterRow} draws a registry one.
 *
 * The first version of this was not a row at all — a plain unclickable label
 * with the chapter's title and nothing else, and every lesson of every chapter
 * listed underneath it whether the learner was in that chapter or not. Three
 * things were wrong with that, and all three were visible on screen:
 *
 * - **No number.** The outline has carried `number` since it was written.
 * - **No lock state.** A chapter could be shut and look identical to an open
 *   one, because only its lessons showed a state.
 * - **Always expanded.** With three chapters that is nineteen rows of a course
 *   the learner has mostly not reached. With eighteen it is unusable.
 *
 * None of it needed new data. `buildPythonOutline` already returns the number,
 * the status and the reason; this component was throwing them away.
 */
function PythonChapterRow({
  node,
  hydrated,
  pathname,
  onNavigate,
}: {
  node: PythonChapterNode;
  hydrated: boolean;
  pathname: string;
  onNavigate: () => void;
}) {
  const href = `/learning/python-from-zero/${node.chapter.slug}`;
  const isHere = pathname.startsWith(href);
  // Everything reads as available until storage has been read, so a returning
  // learner never watches their own course lock and then unlock.
  const status = hydrated ? node.status : 'available';
  const locked = status === 'locked';

  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        title={node.lockedReason}
        className={`flex items-baseline gap-2 rounded-sm px-2 py-1.5 font-mono text-[12.5px] ${
          isHere ? 'bg-inset' : 'hover:bg-inset'
        } ${locked ? 'text-faint' : 'text-muted hover:text-fg'}`}
      >
        <span aria-hidden className={`w-3.5 shrink-0 text-center ${STATUS_CLASS[status]}`}>
          {STATUS_MARK[status]}
        </span>
        <span className="tabular-nums">{node.number}</span>
        <span className="min-w-0 flex-1 truncate">{node.chapter.title}</span>
        <span className="sr-only">{locked ? `Locked. ${node.lockedReason ?? ''}` : status}</span>
      </Link>

      {isHere && !locked ? (
        <ul className="border-line ml-[1.35rem] flex flex-col gap-0.5 border-l pl-2">
          {node.lessons.map((lessonNode) => (
            <PythonRow
              key={lessonNode.path}
              href={`/learning/${lessonNode.path}`}
              label={lessonNode.lesson.title}
              status={hydrated ? lessonNode.status : 'available'}
              lockedReason={lessonNode.lockedReason}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          ))}
          <PythonRow
            href={`/learning/${node.test.path}`}
            label="Chapter test"
            status={hydrated ? node.test.status : 'available'}
            lockedReason={node.test.lockedReason}
            pathname={pathname}
            onNavigate={onNavigate}
            bold
          />
        </ul>
      ) : null}
    </li>
  );
}

/** One lesson row inside an open Python chapter. Locked rows are not linked. */
function PythonRow({
  href,
  label,
  status,
  lockedReason,
  pathname,
  onNavigate,
  bold = false,
}: {
  href: string;
  label: string;
  status: Status;
  lockedReason: string | undefined;
  pathname: string;
  onNavigate: () => void;
  bold?: boolean;
}) {
  const locked = status === 'locked';
  const weight = bold ? 'font-bold' : '';
  const body = (
    <>
      <span aria-hidden className={`w-3 shrink-0 ${STATUS_CLASS[status]}`}>
        {STATUS_MARK[status]}
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </>
  );

  if (locked) {
    return (
      <li>
        <span
          title={lockedReason}
          className={`text-faint flex items-baseline gap-2 rounded-sm px-2 py-1 font-mono text-[11.5px] ${weight}`}
        >
          {body}
          <span className="sr-only">Locked. {lockedReason ?? ''}</span>
        </span>
      </li>
    );
  }

  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={pathname === href ? 'page' : undefined}
        className={`flex items-baseline gap-2 rounded-sm px-2 py-1 font-mono text-[11.5px] ${weight} ${
          pathname === href ? 'text-accent' : 'text-muted hover:bg-inset hover:text-fg'
        }`}
      >
        {body}
      </Link>
    </li>
  );
}

function NavLink({
  href,
  label,
  icon,
  active,
  onClick,
}: {
  href: string;
  label: string;
  icon: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <li>
      <Link
        href={href}
        onClick={onClick}
        aria-current={active ? 'page' : undefined}
        className={`flex items-center gap-2.5 rounded-sm px-2 py-1.5 font-mono text-[12.5px] ${
          active ? 'bg-inset text-accent' : 'text-muted hover:bg-inset hover:text-fg'
        }`}
      >
        <span aria-hidden className="w-3.5 text-center">
          {icon}
        </span>
        {label}
      </Link>
    </li>
  );
}

function MilestoneRow({
  node,
  pathname,
  onNavigate,
}: {
  node: MilestoneNode;
  pathname: string;
  onNavigate: () => void;
}) {
  const href = `/learning/${node.milestone.path}`;
  const locked = node.status === 'locked';

  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        title={node.lockedReason}
        aria-current={pathname === href ? 'page' : undefined}
        className={`flex items-baseline gap-2 rounded-sm px-2 py-1.5 font-mono text-[12.5px] font-bold ${
          pathname === href ? 'bg-inset' : 'hover:bg-inset'
        } ${locked ? 'text-faint' : 'text-muted hover:text-fg'}`}
      >
        <span aria-hidden className={`w-3.5 shrink-0 text-center ${STATUS_CLASS[node.status]}`}>
          {STATUS_MARK[node.status]}
        </span>
        <span aria-hidden className="tabular-nums">
          ★
        </span>
        <span className="min-w-0 flex-1 truncate">Milestone {node.milestone.number}</span>
        <span className="sr-only">
          {locked ? `Locked. ${node.lockedReason ?? ''}` : node.status}
        </span>
      </Link>
    </li>
  );
}

function ChapterRow({
  node,
  pathname,
  onNavigate,
}: {
  node: ChapterNode;
  pathname: string;
  onNavigate: () => void;
}) {
  const href = `/learning/${node.chapter.path}`;
  // Expanded only where the learner actually is, so the tree stays readable
  // once the programme grows past a handful of chapters.
  const isHere = pathname.startsWith(href);
  const locked = node.status === 'locked';

  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        title={node.lockedReason}
        className={`flex items-baseline gap-2 rounded-sm px-2 py-1.5 font-mono text-[12.5px] ${
          isHere ? 'bg-inset' : 'hover:bg-inset'
        } ${locked ? 'text-faint' : 'text-muted hover:text-fg'}`}
      >
        <span aria-hidden className={`w-3.5 shrink-0 text-center ${STATUS_CLASS[node.status]}`}>
          {STATUS_MARK[node.status]}
        </span>
        <span className="tabular-nums">{node.chapter.number}</span>
        <span className="min-w-0 flex-1 truncate">{node.chapter.title}</span>
        <span className="sr-only">
          {locked ? `Locked. ${node.lockedReason ?? ''}` : node.status}
        </span>
      </Link>

      {isHere && !locked ? (
        <ul className="border-line ml-[1.35rem] flex flex-col gap-0.5 border-l pl-2">
          {node.lessons.map((lessonNode) => {
            const lessonHref = `/learning/${lessonNode.lesson.path}`;
            return (
              <li key={lessonNode.lesson.path}>
                <Link
                  href={lessonHref}
                  onClick={onNavigate}
                  title={lessonNode.lockedReason}
                  aria-current={pathname === lessonHref ? 'page' : undefined}
                  className={`flex items-baseline gap-2 rounded-sm px-2 py-1 font-mono text-[11.5px] ${
                    pathname === lessonHref ? 'text-accent' : ''
                  } ${
                    lessonNode.status === 'locked'
                      ? 'text-faint'
                      : 'text-muted hover:bg-inset hover:text-fg'
                  }`}
                >
                  <span aria-hidden className={`w-3 shrink-0 ${STATUS_CLASS[lessonNode.status]}`}>
                    {STATUS_MARK[lessonNode.status]}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{lessonNode.lesson.title}</span>
                </Link>
              </li>
            );
          })}

          <li>
            <Link
              href={`/learning/${node.chapter.path}/test`}
              onClick={onNavigate}
              title={node.test.lockedReason}
              className={`flex items-baseline gap-2 rounded-sm px-2 py-1 font-mono text-[11.5px] font-bold ${
                node.test.status === 'locked'
                  ? 'text-faint'
                  : 'text-muted hover:bg-inset hover:text-fg'
              }`}
            >
              <span aria-hidden className={`w-3 shrink-0 ${STATUS_CLASS[node.test.status]}`}>
                {STATUS_MARK[node.test.status]}
              </span>
              Chapter test
            </Link>
          </li>
        </ul>
      ) : null}
    </li>
  );
}
