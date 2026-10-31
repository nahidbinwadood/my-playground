import { Card, CardHead, Pill } from '@/components/admin/bento';
import CategoryLabel from '@/components/common/category-label';
import { IBlog, ICategory, INote } from '@/types';
import { NotebookPen } from 'lucide-react';
import {
  EmptyRegion,
  formatDate,
  PanelAction,
  Unavailable,
} from './dashboard-primitives';

const RecentNotesPanel = ({
  notesUnavailable,
  noteCount,
  recentNotes,
  blogById,
  categoryById,
}: {
  notesUnavailable: boolean;
  noteCount: number;
  recentNotes: INote[];
  blogById: Map<string, IBlog>;
  categoryById: Map<string, ICategory>;
}) => (
  <Card span={8} medium={12}>
    <CardHead
      icon={NotebookPen}
      tint="accent"
      title="Recent notes"
      subtitle="The latest entries from the journal"
      end={
        notesUnavailable ? (
          <PanelAction href="/admin/notes">All notes</PanelAction>
        ) : (
          <>
            <Pill tone="neutral" dot={false}>
              {noteCount} logged
            </Pill>
            <PanelAction href="/admin/notes">All notes</PanelAction>
          </>
        )
      }
    />

    {notesUnavailable ? (
      <Unavailable what="notes" />
    ) : recentNotes.length > 0 ? (
      <ul className="flex flex-1 flex-col">
        {recentNotes.map((note) => {
          const blog = note.blog ? blogById.get(note.blog) : undefined;

          return (
            <li
              key={note.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line py-2.5 first:border-t-0"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-ink">
                  {note.title}
                </p>
                <p className="mt-0.5 truncate text-[11.5px] text-ink-3">
                  {blog ? blog.title : 'standalone'}
                </p>
              </div>

              <CategoryLabel
                className="shrink-0"
                category={categoryById.get(note.category)}
              />

              <span className="hidden shrink-0 text-xs tabular-nums text-ink-3 sm:block">
                {formatDate(note.createdAt)}
              </span>
            </li>
          );
        })}
      </ul>
    ) : (
      <EmptyRegion
        title="Nothing logged yet"
        hint="No note has been written. The first one starts the streak and fills this list."
        href="/admin/notes/create-note"
        cta="Log a note"
      />
    )}
  </Card>
);

export default RecentNotesPanel;
