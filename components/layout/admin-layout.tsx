'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

import RefreshProvider from '@/providers/refresh-provider';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '../ui/sheet';
import AppSidebar from './app-sidebar';
import DashboardHeader from './dashboard-header';

// The console shell: a 256px rail (logo, grouped nav, log out pinned at the foot)
// beside a column of a 64px header over <main id="main">.
//
// main is the ONLY vertical scroller — the window is locked by
// html[data-sidebar-shell] in globals.css — so pages never produce a second
// scrollbar, and they get the full width beside the rail (no centred column).
const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div
      data-sidebar-shell
      className="flex h-dvh flex-col overflow-hidden bg-paper text-ink"
    >
      <div className="grid min-h-0 flex-1 grid-rows-1 lg:grid-cols-[256px_minmax(0,1fr)]">
        <aside className="hidden min-h-0 flex-col border-r border-line bg-card lg:flex">
          <AppSidebar />
        </aside>

        <div className="flex min-h-0 min-w-0 flex-col overflow-hidden">
          <DashboardHeader onOpenMenu={() => setDrawerOpen(true)} />

          {/* `relative` keeps an absolutely positioned descendant inside this
              scroller instead of growing the document. */}
          <main
            ref={mainRef}
            id="main"
            className="admin-main relative min-h-0 flex-1 overflow-y-auto px-4 pt-6 pb-12 lg:px-7 lg:pt-7"
          >
            <RefreshProvider>{children}</RefreshProvider>
          </main>
        </div>
      </div>

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side="left"
          className="w-[min(300px,86vw)] gap-0 border-r border-line bg-card p-0 [&>button]:hidden"
        >
          <SheetTitle className="sr-only">Admin menu</SheetTitle>
          <SheetDescription className="sr-only">
            Admin console navigation
          </SheetDescription>
          <AppSidebar
            onNavigate={() => setDrawerOpen(false)}
            onClose={() => setDrawerOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default AdminLayout;
