'use client';

import { Card, Kpi } from '@/components/admin/bento';
import { getJournalStats } from '@/lib/journal';
import { INote } from '@/types';
import {
  CalendarDays,
  CircleCheck,
  CircleDashed,
  Link2,
  NotebookPen,
} from 'lucide-react';

const NotesListStats = ({ notes }: { notes: INote[] }) => {
  const journal = getJournalStats(notes);
  const completedCount = notes.filter((note) => note.status === 'COMPLETE').length;
  const draftCount = notes.filter(
    (note) => (note.status ?? 'DRAFT') === 'DRAFT'
  ).length;
  const attachedCount = notes.filter((note) => Boolean(note.blog)).length;

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-5">
      <Card>
        <Kpi
          label="All notes"
          value={journal.totalNotes}
          icon={NotebookPen}
          tint="accent"
          foot="Total logged"
        />
      </Card>
      <Card>
        <Kpi
          label="Completed"
          value={completedCount}
          icon={CircleCheck}
          tint="green"
          tone="ok"
          foot="Public on /notes"
        />
      </Card>
      <Card>
        <Kpi
          label="In draft"
          value={draftCount}
          icon={CircleDashed}
          tint="amber"
          tone={draftCount > 0 ? 'warn' : 'ink'}
          foot="Private in-progress"
        />
      </Card>
      <Card>
        <Kpi
          label="This month"
          value={journal.entriesThisMonth}
          icon={CalendarDays}
          tint="violet"
          foot={journal.monthLabel}
        />
      </Card>
      <Card>
        <Kpi
          label="Attached"
          value={attachedCount}
          icon={Link2}
          tint="slate"
          foot="Linked to blogs"
        />
      </Card>
    </div>
  );
};

export default NotesListStats;
