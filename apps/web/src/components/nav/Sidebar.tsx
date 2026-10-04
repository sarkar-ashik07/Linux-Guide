'use client';

import type { ChapterNode, MilestoneNode, Status } from '@linuxguide/curriculum';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Fragment } from 'react';
import { useProgress } from '@/lib/progress/store';

/** A short course rail; the course page holds the full outline. */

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
  const { outline, hydrated, nextUp } = useProgress();
  const pathname = usePathname();
  const currentPath = pathname.replace(/\/$/, '') || '/';

  // Inside a course, follow that course. Else follow the next lesson.
  const activeCourse = currentPath.startsWith('/learning/') ? currentPath.split('/')[2] : undefined;
  const focusCourse = activeCourse ?? (nextUp.kind === 'done' ? undefined : nextUp.course.slug);
  const onCoursePage = currentPath === `/learning/${focusCourse}`;

  return (
    <nav aria-label="Course contents" className="flex flex-col gap-6 px-3 py-4">
      <ul className="flex flex-col gap-0.5">
        <NavLink
          href="/"
          label="Dashboard"
          icon="⌂"
          active={currentPath === '/'}
          onClick={onNavigate}
        />
        <NavLink
          href="/learning"
          label="Learning"
          icon="▤"
          active={currentPath.startsWith('/learning')}
          onClick={onNavigate}
        />
        <NavLink
          href="/practice"
          label="Practice"
          icon="⌨"
          active={currentPath.startsWith('/practice')}
          onClick={onNavigate}
        />
      </ul>

      {outline.map((courseNode) => {
        // Keep the current chapter and its neighbors visible. The full course
        // page remains one click away when the learner wants the whole map.
        const expanded = focusCourse === courseNode.course.slug && currentPath !== '/learning';
        const currentChapter = courseNode.chapters.findIndex((node) =>
          currentPath.startsWith(`/learning/${node.chapter.path}`),
        );
        const nextChapter =
          nextUp.kind !== 'done' && nextUp.course.slug === courseNode.course.slug
            ? courseNode.chapters.findIndex((node) => node.chapter.path === nextUp.chapter.path)
            : 0;
        const chapterIndex = currentChapter >= 0 ? currentChapter : Math.max(0, nextChapter);
        const visibleChapters = courseNode.chapters.slice(
          Math.max(0, chapterIndex - 1),
          chapterIndex + 3,
        );

        return (
          <div key={courseNode.course.slug}>
            <div className="mb-2 flex items-baseline justify-between gap-2 px-2">
              <Link
                href={`/learning/${courseNode.course.slug}`}
                onClick={onNavigate}
                className={`hover:text-accent font-mono text-[11px] font-bold uppercase tracking-[0.1em] ${
                  expanded ? 'text-muted' : 'text-faint'
                }`}
              >
                {courseNode.course.title}
              </Link>
              <span className="text-faint font-mono text-[11px] tabular-nums">
                {hydrated ? `${courseNode.chaptersComplete}/${courseNode.chapters.length}` : '—'}
              </span>
            </div>

            {expanded ? (
              <ul className="flex flex-col gap-0.5">
                {visibleChapters.map((chapterNode) => (
                  <Fragment key={chapterNode.chapter.path}>
                    <ChapterRow node={chapterNode} pathname={currentPath} onNavigate={onNavigate} />
                    {/*
                      A sibling of the chapters, not a child of one. It examines
                      a run of them, and nesting it under the last chapter would
                      say something untrue about what it covers.
                    */}
                    {chapterNode.milestone ? (
                      <MilestoneRow
                        node={chapterNode.milestone}
                        pathname={currentPath}
                        onNavigate={onNavigate}
                      />
                    ) : null}
                  </Fragment>
                ))}
              </ul>
            ) : null}
            {expanded && !onCoursePage ? (
              <Link
                href={`/learning/${courseNode.course.slug}`}
                onClick={onNavigate}
                className="text-accent hover:text-accent-strong mt-2 block px-2 font-mono text-xs font-semibold"
              >
                View full course outline →
              </Link>
            ) : null}
          </div>
        );
      })}
    </nav>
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
        className={`flex items-center gap-2.5 rounded px-2.5 py-2 font-mono text-[13px] ${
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
        className={`flex items-baseline gap-2 rounded px-2.5 py-2 font-mono text-[13px] font-bold ${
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
        className={`flex items-baseline gap-2 rounded px-2.5 py-2 font-mono text-[13px] ${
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
                  className={`flex items-baseline gap-2 rounded px-2 py-1.5 font-mono text-xs ${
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
              className={`flex items-baseline gap-2 rounded px-2 py-1.5 font-mono text-xs font-bold ${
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
