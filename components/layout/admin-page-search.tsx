'use client';

import { ArrowRight, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState } from 'react';

import CommonModal from '@/components/modal/common-modal';
import {
  adminSearchGroups,
  adminSearchItems,
  IAdminSearchItem,
} from '@/lib/nav-items';
import { cn } from '@/lib/utils';

const matches = (item: IAdminSearchItem, query: string) => {
  const haystack = `${item.title} ${item.group} ${item.keywords ?? ''}`.toLowerCase();
  return haystack.includes(query);
};

const AdminPageSearch = () => {
  const router = useRouter();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [mod, setMod] = useState('Ctrl');

  useEffect(() => {
    if (typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent)) {
      requestAnimationFrame(() => setMod('⌘'));
    }
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((current) => {
          if (!current) {
            setQuery('');
            setActive(0);
          }
          return !current;
        });
      }
    };

    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const normalized = query.trim().toLowerCase();
  const results = adminSearchGroups
    .map((group) => ({
      group,
      items: adminSearchItems.filter(
        (item) => item.group === group && (!normalized || matches(item, normalized))
      ),
    }))
    .filter((group) => group.items.length > 0);
  const flat = results.flatMap((group) => group.items);
  const current = flat.length > 0 ? Math.min(active, flat.length - 1) : -1;

  const show = (next: boolean) => {
    setOpen(next);
    if (next) {
      setQuery('');
      setActive(0);
    }
  };

  const go = (href?: string) => {
    if (!href) return;
    setOpen(false);
    router.push(href);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (flat.length === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current + step + flat.length) % flat.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(flat[current]?.href);
    }
  };

  const starts = results.map((_, index) =>
    results.slice(0, index).reduce((total, group) => total + group.items.length, 0)
  );

  return (
    <>
      <button
        type="button"
        onClick={() => show(true)}
        aria-label="Search admin pages"
        aria-keyshortcuts="Meta+K Control+K"
        className="group flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-[10px] border border-line bg-paper px-3 text-[13px] text-ink-3 transition-colors hover:border-line-2 hover:bg-card hover:text-ink-2 max-lg:w-10 max-lg:flex-none max-lg:justify-center max-lg:px-0 lg:max-w-[440px]"
      >
        <Search
          aria-hidden="true"
          className="size-[18px] shrink-0 transition-transform group-hover:scale-110"
        />
        <span className="truncate max-lg:hidden">Search pages…</span>
        <kbd className="ml-auto hidden rounded border border-line-2 bg-card px-1.5 py-px font-mono text-[11px] text-ink-3 lg:inline">
          {mod} K
        </kbd>
      </button>

      <CommonModal
        open={open}
        onOpenChange={show}
        title="Search pages"
        description="Jump to any console page. Use the arrow keys and Enter."
        className="sm:max-w-[560px]"
      >
        <div className="flex items-center gap-3 border-b border-line pb-3">
          <Search aria-hidden="true" className="size-5 shrink-0 text-ink-3" />
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={
              current >= 0 ? `${listId}-${current}` : undefined
            }
            aria-label="Search pages"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Where to? Try notes, categories, or new post…"
            className="h-10 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-3"
          />
          <kbd className="rounded border border-line-2 bg-paper px-1.5 py-px font-mono text-[11px] text-ink-3">
            Esc
          </kbd>
        </div>

        <div
          id={listId}
          role="listbox"
          aria-label="Pages"
          className="pt-2"
        >
          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-ink-3">
              No page matches “{query.trim()}”.
            </p>
          ) : null}

          {results.map((group, groupIndex) => (
            <div key={group.group} role="group" aria-label={group.group}>
              <div className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-[0.08em] text-ink-3 uppercase">
                {group.group}
              </div>
              {group.items.map((item, itemIndex) => {
                const index = (starts[groupIndex] ?? 0) + itemIndex;
                const isActive = index === current;
                const Icon = item.icon;

                return (
                  <div
                    key={`${group.group}-${item.href}`}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={isActive}
                    ref={(element) => {
                      if (isActive) {
                        element?.scrollIntoView({ block: 'nearest' });
                      }
                    }}
                    onMouseMove={() => setActive(index)}
                    onClick={() => go(item.href)}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink-2 transition-colors',
                      isActive && 'bg-paper-2 text-ink'
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      className="size-[18px] shrink-0 text-ink-3"
                    />
                    <span className="flex-1 truncate">{item.title}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className={cn(
                        'size-4 text-ink-3 opacity-0 transition-opacity',
                        isActive && 'opacity-100'
                      )}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </CommonModal>
    </>
  );
};

export default AdminPageSearch;
