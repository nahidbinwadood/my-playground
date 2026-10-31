import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { cn } from '@/lib/utils';

interface BreadcrumbItemType {
  label: string;
  href?: string;
}

const PageHeader = ({
  title,
  subtitle,
  className,
  breadcrumbs,
  eyebrow,
  action,
  children,
}: {
  title: string;
  subtitle: string;
  className?: string;
  breadcrumbs?: BreadcrumbItemType[];
  eyebrow?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) => {
  const actionSlot = action ?? children;

  return (
    <div
      className={cn(
        'mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between',
        className
      )}
    >
      <div className="min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav aria-label="Breadcrumb" className="mb-1.5">
            <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-ink-3">
              {breadcrumbs.map((item, index) => (
                <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
                  {index > 0 ? (
                    <ChevronRight
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-ink-3/60"
                    />
                  ) : null}
                  {item.href ? (
                    <Link
                      href={item.href}
                      className="rounded-sm transition-colors hover:text-ink"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className="text-ink-2">{item.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : eyebrow ? (
          <p className="mb-1.5 text-[13px] text-ink-3">{eyebrow}</p>
        ) : null}

        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.025em] text-balance text-ink wrap-break-word sm:text-[28px]">
          {title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-ink-3">
          {subtitle}
        </p>
      </div>

      {actionSlot ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
          {actionSlot}
        </div>
      ) : null}
    </div>
  );
};

export default PageHeader;
