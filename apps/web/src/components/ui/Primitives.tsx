import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

type ButtonVariant = 'solid' | 'ghost';

const BUTTON_BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded px-5 py-2.5 font-mono text-[13px] font-bold tracking-[0.04em] uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-50';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  solid: 'bg-accent text-bg shadow-sm hover:bg-accent-strong',
  ghost: 'border border-line text-muted hover:border-accent hover:text-accent',
};

export function Button({
  variant = 'solid',
  className = '',
  ...props
}: ComponentProps<'button'> & { variant?: ButtonVariant }) {
  return (
    <button className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${className}`} {...props} />
  );
}

export function ButtonLink({
  variant = 'solid',
  className = '',
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${className}`} {...props} />;
}

/**
 * A progress bar drawn with block characters.
 *
 * A terminal product should look like one; a rounded gradient bar here would
 * belong to a different application.
 */
export function ProgressBar({
  done,
  total,
  width = 12,
  className = '',
}: {
  done: number;
  total: number;
  width?: number;
  className?: string;
}) {
  const filled = total === 0 ? 0 : Math.round((done / total) * width);
  return (
    <span
      className={`font-mono tracking-tighter ${className}`}
      role="img"
      aria-label={`${done} of ${total} complete`}
    >
      <span className="text-accent">{'█'.repeat(filled)}</span>
      <span className="text-line">{'░'.repeat(Math.max(0, width - filled))}</span>
    </span>
  );
}

type PillTone = 'neutral' | 'ready' | 'active' | 'done';

const PILL_TONES: Record<PillTone, string> = {
  neutral: 'border-line text-faint',
  ready: 'border-info text-info',
  active: 'border-accent text-accent',
  done: 'border-pass text-pass',
};

export function Pill({ tone = 'neutral', children }: { tone?: PillTone; children: ReactNode }) {
  return (
    <span
      className={`rounded-xs inline-block border px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.1em] ${PILL_TONES[tone]}`}
    >
      {children}
    </span>
  );
}

/**
 * The column every page is laid out in.
 *
 * Wide enough to use the screen rather than stranding content in a narrow strip
 * with empty gutters either side. Line length is held to a readable measure by
 * `prose-lesson` on the text itself, not by starving the whole page of width —
 * so tables, terminals and command lists get the room they need.
 */
export function PageShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div
      className={`mx-auto w-full px-5 pb-24 pt-8 sm:px-8 lg:px-10 ${
        wide ? 'max-w-none' : 'max-w-5xl'
      }`}
    >
      {children}
    </div>
  );
}

export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="mb-3 mt-2.5 text-balance font-mono text-[clamp(1.85rem,3vw,2.35rem)] font-bold leading-tight tracking-tight">
      {children}
    </h1>
  );
}

export function Lede({ children }: { children: ReactNode }) {
  return <p className="prose-lesson text-muted max-w-[58ch] text-[1.05rem]">{children}</p>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-accent font-mono text-xs font-semibold uppercase tracking-[0.12em]">
      {children}
    </p>
  );
}

export function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="border-line text-muted mb-4 border-b pb-2 font-mono text-[13px] font-bold uppercase tracking-[0.1em]">
      {children}
    </h2>
  );
}
