import { Card, CardHead, Kpi, Pill } from '@/components/admin/bento';
import CategoryLabel from '@/components/common/category-label';
import { getActivity, getJournalStats } from '@/lib/journal';
import { ICategory } from '@/types';
import { CalendarDays, Flame, NotebookPen, Tags } from 'lucide-react';
import ActivityCalendar from './activity-calendar';
import { EmptyRegion, Unavailable, unknown } from './dashboard-primitives';

const JournalPanel = ({
  journal,
  activity,
  notesUnavailable,
  categoriesUnavailable,
  topicsCovered,
  categoryCount,
  focusCategory,
  completedCount,
  draftCount,
}: {
  journal: ReturnType<typeof getJournalStats>;
  activity: ReturnType<typeof getActivity>;
  notesUnavailable: boolean;
  categoriesUnavailable: boolean;
  topicsCovered: number;
  categoryCount: number;
  focusCategory: ICategory | undefined;
  completedCount: number;
  draftCount: number;
}) => (
  <>
    {/* KPI 1: Current streak */}
    <Card span={3} medium={6}>
      <Kpi
        label="Current streak"
        icon={Flame}
        value={notesUnavailable ? unknown : `${journal.currentStreak}d`}
        tint="accent"
        tone={journal.loggedToday ? 'brand' : 'dim'}
        foot={
          notesUnavailable
            ? 'notes unavailable'
            : `longest ${journal.longestStreak}d · ${
                journal.loggedToday ? 'logged today' : 'nothing logged yet'
              }`
        }
      />
    </Card>

    {/* KPI 2: Notes logged */}
    <Card span={3} medium={6}>
      <Kpi
        label="Notes logged"
        icon={NotebookPen}
        value={notesUnavailable ? unknown : journal.totalNotes}
        tint="green"
        tone="ok"
        foot={
          notesUnavailable
            ? 'notes unavailable'
            : `${completedCount} completed · ${draftCount} draft`
        }
      />
    </Card>

    {/* KPI 3: Entries this month */}
    <Card span={3} medium={6}>
      <Kpi
        label="Entries this month"
        icon={CalendarDays}
        value={notesUnavailable ? unknown : journal.entriesThisMonth}
        tint="violet"
        foot={journal.monthLabel}
      />
    </Card>

    {/* KPI 4: Topics touched */}
    <Card span={3} medium={6}>
      <Kpi
        label="Topics touched"
        icon={Tags}
        value={
          notesUnavailable || categoriesUnavailable
            ? unknown
            : `${topicsCovered} of ${categoryCount}`
        }
        tint="amber"
        foot={
          focusCategory ? (
            <span className="flex items-center gap-1.5 truncate">
              focus: <CategoryLabel category={focusCategory} />
            </span>
          ) : (
            'coverage from notes'
          )
        }
      />
    </Card>

    {/* Row 2: Activity calendar */}
    <Card span={8} medium={12} className="min-h-[320px]">
      <CardHead
        icon={CalendarDays}
        tint="violet"
        title="Activity"
        subtitle="A day lights up when a note is logged"
        end={
          notesUnavailable ? undefined : (
            <Pill tone="cherry" dot={false}>
              {activity.loggedDays} of {activity.elapsedDays} days
            </Pill>
          )
        }
      />

      <div className="flex flex-1 flex-col">
        {notesUnavailable ? (
          <Unavailable what="notes" />
        ) : journal.totalNotes > 0 ? (
          <ActivityCalendar activity={activity} />
        ) : (
          <EmptyRegion
            title="No activity yet"
            hint="The calendar fills a day at a time. A logged note lights up today."
            href="/admin/notes/create-note"
            cta="Log a note"
          />
        )}
      </div>
    </Card>
  </>
);

export default JournalPanel;
