'use client';

import { Menu } from 'lucide-react';

import AdminPageSearch from './admin-page-search';
import ProfileMenu from './profile-menu';

export default function DashboardHeader({
  onOpenMenu,
}: {
  onOpenMenu: () => void;
}) {
  return (
    <header className="z-30 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-card px-4 lg:px-7">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open menu"
        className="grid size-10 shrink-0 place-items-center rounded-[10px] border border-line bg-card text-ink-2 transition-colors hover:border-line-2 hover:bg-paper-2 hover:text-ink lg:hidden"
      >
        <Menu aria-hidden="true" className="size-[18px]" />
      </button>

      <AdminPageSearch />

      <div className="ml-auto flex min-w-0 shrink-0 items-center gap-2">
        <ProfileMenu />
      </div>
    </header>
  );
}
