'use client';

import { BookOpen, LogOut, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import { useLogout } from '@/components/common/logoutButton';
import { navGroups } from '@/lib/nav-items';
import { cn } from '@/lib/utils';

const AppSidebar = ({
  onNavigate,
  onClose,
}: {
  onNavigate?: () => void;
  onClose?: () => void;
}) => {
  const pathname = usePathname();
  const logout = useLogout();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-card text-ink">
      <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-[18px]">
        <Link
          href="/admin/dashboard"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5 rounded-md"
        >
          <span
            aria-hidden="true"
            className="grid size-7 shrink-0 place-items-center rounded-lg bg-signal text-signal-foreground"
          >
            <BookOpen className="size-4" strokeWidth={2.2} />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[15px] font-bold tracking-[-0.02em] text-ink">
              playground
            </span>
            <span className="block text-[11.5px] font-medium text-ink-3">
              Console
            </span>
          </span>
        </Link>

        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="grid size-9 shrink-0 place-items-center rounded-[10px] border border-line bg-card text-ink-2 transition-colors hover:border-line-2 hover:bg-paper-2 hover:text-ink"
          >
            <X aria-hidden="true" className="size-[18px]" />
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Admin"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3"
      >
        {navGroups.map((group, groupIndex) => (
          <div
            key={group.title ?? `group-${groupIndex}`}
            className="flex flex-col gap-0.5"
          >
            {group.title ? (
              <div className="px-2.5 pt-4 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-3">
                {group.title}
              </div>
            ) : null}

            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/admin/dashboard'
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'group relative flex items-center gap-[11px] rounded-[10px] px-2.5 py-2 text-[13.5px] font-medium text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink',
                    isActive &&
                      'bg-signal-wash font-semibold text-brand-ink hover:bg-signal-wash hover:text-brand-ink'
                  )}
                >
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-2 bottom-2 -left-3 w-[3px] rounded-r-[3px] bg-signal"
                    />
                  ) : null}
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      'size-[18px] shrink-0 transition-colors',
                      isActive ? 'text-brand-ink' : 'text-ink-3 group-hover:text-ink-2'
                    )}
                  />
                  <span className="min-w-0 flex-1 truncate">{item.title}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-line p-3">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-label="Log out of the admin console"
          className="flex h-[42px] w-full items-center gap-[11px] rounded-[10px] border border-line bg-card px-3 text-left text-[13.5px] font-semibold text-crit-ink transition-colors hover:border-crit/30 hover:bg-crit-wash disabled:cursor-wait disabled:opacity-70"
        >
          <LogOut aria-hidden="true" className="size-[18px] shrink-0" />
          {loggingOut ? 'Logging out…' : 'Log out'}
        </button>
      </div>
    </div>
  );
};

export default AppSidebar;
