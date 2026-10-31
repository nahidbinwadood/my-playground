'use client';

import { logoutAction } from '@/actions/auth.action';
import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { DropdownMenuItem } from '../ui/dropdown-menu';

export const useLogout = () => {
  const router = useRouter();

  return async () => {
    try {
      const response = await logoutAction();

      if (response.success) {
        toast.success('Logged out', {
          description:
            response?.message ||
            'Your session ended. Log in again to return to the console.',
        });
        router.push('/auth/login');
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'The server did not respond. Try again.';
      toast.error('Logout failed', { description: message });
    }
  };
};

const LogoutButton = () => {
  const handleLogout = useLogout();

  return (
    <DropdownMenuItem
      onClick={handleLogout}
      aria-label="Log out of the admin console"
      className="text-fail-ink focus:bg-fail/10 focus:text-fail-ink"
    >
      <LogOut aria-hidden="true" className="size-4 text-fail" />
      <span>Log out</span>
    </DropdownMenuItem>
  );
};

export default LogoutButton;
