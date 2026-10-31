import PageHeader from '@/components/common/page-header';
import { Pill, PillTone } from '@/components/admin/bento';
import { Button } from '@/components/ui/button';
import { JOURNAL_TIME_ZONE, TReminderStatus } from '@/lib/journal';
import { Plus } from 'lucide-react';
import Link from 'next/link';

const todayFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: JOURNAL_TIME_ZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const REMINDER_TONE: Record<TReminderStatus['kind'], PillTone> = {
  logged: 'good',
  next: 'warn',
  done: 'neutral',
};

const reminderText = (status: TReminderStatus) =>
  status.kind === 'logged'
    ? 'Logged today'
    : status.kind === 'next'
      ? `Next reminder ${status.slot}:00`
      : 'No more reminders today';

const DashboardHeader = ({
  reminder,
  notesUnavailable,
}: {
  reminder: TReminderStatus;
  notesUnavailable: boolean;
}) => (
  <PageHeader
    eyebrow={todayFmt.format(new Date()).toLowerCase()}
    title="Overview"
    subtitle="Where the streak stands, what was logged, and what is still a draft."
    action={
      <>
        {notesUnavailable ? null : (
          <Pill tone={REMINDER_TONE[reminder.kind]}>{reminderText(reminder)}</Pill>
        )}
        <Button asChild variant="outline">
          <Link href="/admin/blogs/create-blog">New post</Link>
        </Button>
        <Button asChild>
          <Link href="/admin/notes/create-note">
            <Plus className="size-4" aria-hidden="true" />
            New note
          </Link>
        </Button>
      </>
    }
  />
);

export default DashboardHeader;
