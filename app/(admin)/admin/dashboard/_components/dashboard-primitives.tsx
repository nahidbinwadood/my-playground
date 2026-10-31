import { Button } from '@/components/ui/button';
import Link from 'next/link';

const dateFmt = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export const formatDate = (value?: string) =>
  value ? dateFmt.format(new Date(value)) : '—';

export const unknown = '—';

export const PanelAction = ({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) => (
  <Button
    asChild
    variant="ghost"
    size="sm"
    className="h-8 px-2 text-xs font-medium text-ink-3 hover:bg-paper-2 hover:text-ink"
  >
    <Link href={href}>{children}</Link>
  </Button>
);

export const EmptyRegion = ({
  title,
  hint,
  href,
  cta,
}: {
  title: string;
  hint: string;
  href?: string;
  cta?: string;
}) => (
  <div className="flex h-full min-h-40 flex-col items-center justify-center gap-1.5 px-2 py-8 text-center">
    <p className="text-[13px] font-semibold text-ink">{title}</p>
    <p className="max-w-sm text-[12.5px] leading-relaxed text-ink-3">{hint}</p>
    {href && cta ? (
      <Button asChild variant="outline" size="sm" className="mt-3">
        <Link href={href}>{cta}</Link>
      </Button>
    ) : null}
  </div>
);

export const Unavailable = ({ what }: { what: string }) => (
  <div className="flex h-full min-h-40 flex-col items-center justify-center px-2 py-8 text-center">
    <p className="text-[13px] font-semibold text-warn-ink">
      Could not load {what}
    </p>
    <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink-3">
      The API did not respond. The figures for this panel are missing, not zero.
    </p>
  </div>
);
