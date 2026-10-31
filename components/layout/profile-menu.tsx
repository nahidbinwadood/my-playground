'use client';

import { ArrowLeft, ChevronDown, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';

import { useAuthContext } from '@/providers/auth-provider';
import LogoutButton from '../common/logoutButton';
import { Avatar, AvatarFallback } from '../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

const getInitials = (name?: string) =>
  name
    ? name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'A';

const ProfileMenu = () => {
  const { user } = useAuthContext();
  const name = user?.name || 'Admin';
  const email = user?.email;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Account menu for ${name}`}
          className="flex h-10 items-center gap-2.5 rounded-[10px] px-1.5 text-left transition-colors hover:bg-paper-2 focus-visible:bg-paper-2"
        >
          <Avatar className="size-8 shrink-0 rounded-full">
            <AvatarFallback className="bg-signal-wash text-xs font-semibold text-brand-ink">
              {getInitials(user?.name)}
            </AvatarFallback>
          </Avatar>

          <span className="hidden min-w-0 leading-tight xl:block">
            <span className="block max-w-40 truncate text-[13px] font-semibold text-ink">
              {name}
            </span>
            {email ? (
              <span className="block max-w-40 truncate text-[11.5px] text-ink-3">
                {email}
              </span>
            ) : null}
          </span>

          <span className="hidden rounded-full border border-signal-line bg-signal-wash px-2 py-0.5 text-[10.5px] font-semibold text-brand-ink sm:inline">
            Admin
          </span>

          <ChevronDown
            aria-hidden="true"
            className="hidden size-3.5 shrink-0 text-ink-3 sm:block"
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-64 rounded-xl border-line bg-card p-1.5 shadow-card"
      >
        <div className="flex items-center gap-2.5 px-2 py-2">
          <Avatar className="size-9 shrink-0 rounded-full">
            <AvatarFallback className="bg-signal-wash text-xs font-semibold text-brand-ink">
              {getInitials(user?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 gap-0.5">
            <p className="truncate text-sm font-semibold text-ink">{name}</p>
            {email ? (
              <p className="truncate text-[11.5px] text-ink-3">{email}</p>
            ) : null}
          </div>
        </div>

        <DropdownMenuSeparator className="bg-line" />

        <DropdownMenuItem asChild className="rounded-lg text-[13px] text-ink-2 focus:bg-paper-2 focus:text-ink">
          <Link href="/admin/dashboard">
            <LayoutDashboard aria-hidden="true" className="size-4 text-ink-3" />
            <span>Dashboard</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild className="rounded-lg text-[13px] text-ink-2 focus:bg-paper-2 focus:text-ink">
          <Link href="/">
            <ArrowLeft aria-hidden="true" className="size-4 text-ink-3" />
            <span>Back to site</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-line" />

        <LogoutButton />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ProfileMenu;
