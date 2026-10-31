import { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type BentoSpan = 2 | 3 | 4 | 6 | 8 | 12;
export type AdminTint =
  | 'accent'
  | 'violet'
  | 'amber'
  | 'rose'
  | 'green'
  | 'slate';

const TINT_CLASS: Record<AdminTint, string> = {
  accent: 'bg-signal-wash text-brand-ink',
  violet: 'bg-iris/10 text-iris-ink',
  amber: 'bg-warn/15 text-warn-ink',
  rose: 'bg-fail/10 text-fail-ink',
  green: 'bg-ok-wash text-ok-ink',
  slate: 'bg-paper-2 text-ink-3',
};

export function Bento({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn('bento', className)}>{children}</div>;
}

export function Card({
  children,
  span = 12,
  medium,
  tone,
  className,
}: {
  children: ReactNode;
  span?: BentoSpan;
  medium?: 6 | 12;
  tone?: 'warn' | 'crit';
  className?: string;
}) {
  return (
    <section
      data-span={span}
      data-medium={medium}
      className={cn(
        'relative flex min-w-0 flex-col rounded-[18px] border border-line bg-card p-[18px] shadow-card transition-[border-color,box-shadow,translate]',
        tone === 'warn' && 'border-warn/40 ring-3 ring-warn/15',
        tone === 'crit' && 'border-fail/40 ring-3 ring-fail/15',
        className
      )}
    >
      {children}
    </section>
  );
}

export function CardHead({
  icon: Icon,
  title,
  subtitle,
  tint = 'accent',
  end,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  subtitle?: ReactNode;
  tint?: AdminTint;
  end?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn('mb-3 flex min-h-9 items-center gap-2.5', className)}
    >
      {Icon ? (
        <span
          className={cn(
            'grid size-9 shrink-0 place-items-center rounded-[10px]',
            TINT_CLASS[tint]
          )}
        >
          <Icon aria-hidden="true" className="size-5" strokeWidth={2} />
        </span>
      ) : null}
      <div className="min-w-0">
        <h2 className="truncate text-[15px] leading-snug font-semibold text-ink">
          {title}
        </h2>
        {subtitle ? (
          <p className="truncate text-[13px] leading-snug text-ink-3">
            {subtitle}
          </p>
        ) : null}
      </div>
      {end ? (
        <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-2">
          {end}
        </div>
      ) : null}
    </header>
  );
}

export function Kpi({
  label,
  value,
  foot,
  icon: Icon,
  tint = 'accent',
  tone = 'ink',
  className,
}: {
  label: string;
  value: ReactNode;
  foot?: ReactNode;
  icon?: LucideIcon;
  tint?: AdminTint;
  tone?: 'ink' | 'brand' | 'ok' | 'warn' | 'crit' | 'dim';
  className?: string;
}) {
  const toneClass = {
    ink: 'text-ink',
    brand: 'text-brand-ink',
    ok: 'text-ok-ink',
    warn: 'text-warn-ink',
    crit: 'text-fail-ink',
    dim: 'text-ink-3',
  }[tone];

  return (
    <div className={cn('flex min-w-0 flex-1 flex-col justify-between gap-2', className)}>
      <div className="flex items-center justify-between gap-1.5 text-[13px] font-medium text-ink-3">
        <span className="truncate">{label}</span>
        {Icon ? (
          <span
            className={cn(
              'grid size-7 shrink-0 place-items-center rounded-lg',
              TINT_CLASS[tint]
            )}
          >
            <Icon aria-hidden="true" className="size-4" strokeWidth={2} />
          </span>
        ) : null}
      </div>
      <div
        className={cn(
          'truncate text-[30px] font-semibold leading-none tracking-[-0.035em] tabular-nums',
          toneClass
        )}
      >
        {value}
      </div>
      {foot ? <div className="text-xs text-ink-3">{foot}</div> : null}
    </div>
  );
}

export function StatRows({
  rows,
  className,
}: {
  rows: { label: string; value: ReactNode }[];
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col', className)}>
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-center justify-between gap-3 border-t border-line py-2.5 text-[13px] first:border-t-0"
        >
          <span className="text-ink-3">{row.label}</span>
          <span className="min-w-0 truncate text-right font-medium text-ink">
            {row.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function FillList({
  isEmpty,
  empty,
  minHeight = 200,
  children,
  className,
}: {
  isEmpty: boolean;
  empty: ReactNode;
  minHeight?: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('relative flex-1', className)} style={{ minHeight }}>
      {isEmpty ? (
        <div className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-ink-3">
          {empty}
        </div>
      ) : (
        <div className="absolute inset-0 overflow-y-auto overscroll-contain">
          {children}
        </div>
      )}
    </div>
  );
}

export type PillTone = 'neutral' | 'good' | 'warn' | 'bad' | 'info' | 'cherry';

const PILL_TONE: Record<PillTone, string> = {
  neutral: 'border-line-2 bg-paper-2 text-ink-3',
  good: 'border-ok/30 bg-ok-wash text-ok-ink',
  warn: 'border-warn/30 bg-warn-wash text-warn-ink',
  bad: 'border-fail/30 bg-fail-wash text-fail-ink',
  info: 'border-iris/30 bg-iris/10 text-iris-ink',
  cherry: 'border-signal-line bg-signal-wash text-brand-ink',
};

const PILL_DOT: Record<PillTone, string> = {
  neutral: 'bg-ink-3',
  good: 'bg-ok',
  warn: 'bg-warn',
  bad: 'bg-fail',
  info: 'bg-iris',
  cherry: 'bg-signal',
};

export function Pill({
  children,
  tone = 'neutral',
  dot = true,
  className,
}: {
  children: ReactNode;
  tone?: PillTone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold leading-5',
        PILL_TONE[tone],
        className
      )}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={cn('size-1.5 shrink-0 rounded-full', PILL_DOT[tone])}
        />
      ) : null}
      {children}
    </span>
  );
}
