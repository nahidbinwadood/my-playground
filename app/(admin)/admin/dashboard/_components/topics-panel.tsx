import { Card, CardHead, Pill } from '@/components/admin/bento';
import { CATEGORY_TONE_FILL } from '@/lib/categories';
import { cn } from '@/lib/utils';
import { Tags } from 'lucide-react';
import { TNotesByTopic } from './dashboard-data';
import { EmptyRegion, Unavailable } from './dashboard-primitives';

const TopicsPanel = ({
  notesUnavailable,
  categoriesUnavailable,
  topicsCovered,
  categoryCount,
  noteCount,
  notesByTopic,
  topicTotal,
}: {
  notesUnavailable: boolean;
  categoriesUnavailable: boolean;
  topicsCovered: number;
  categoryCount: number;
  noteCount: number;
  notesByTopic: TNotesByTopic;
  topicTotal: number;
}) => (
  <Card span={4} medium={12}>
    <CardHead
      icon={Tags}
      tint="amber"
      title="Topics"
      subtitle="Coverage from notes"
      end={
        notesUnavailable || categoriesUnavailable ? undefined : (
          <Pill tone="info" dot={false}>
            {topicsCovered} of {categoryCount}
          </Pill>
        )
      }
    />

    {notesUnavailable ? (
      <Unavailable what="notes" />
    ) : categoriesUnavailable ? (
      <Unavailable what="categories" />
    ) : noteCount > 0 ? (
      <div className="flex flex-1 flex-col justify-center gap-4">
        <div
          aria-hidden="true"
          className="flex h-2.5 gap-[3px] overflow-hidden rounded-full bg-paper-2"
        >
          {notesByTopic
            .filter((row) => row.count > 0)
            .map((row) => (
              <span
                key={row.category.id}
                className={cn(
                  'h-full',
                  CATEGORY_TONE_FILL[row.category.tone] ?? 'bg-ink-3'
                )}
                style={{
                  width: `${(row.count / Math.max(1, topicTotal)) * 100}%`,
                }}
              />
            ))}
        </div>

        <dl className="flex flex-col">
          {notesByTopic.map((row) => (
            <div
              key={row.category.id}
              className="flex items-center justify-between gap-3 border-t border-line py-2.5 text-[13px] first:border-t-0"
            >
              <dt className="flex min-w-0 items-center gap-2 text-ink-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-2 shrink-0 rounded-[2px]',
                    CATEGORY_TONE_FILL[row.category.tone] ?? 'bg-ink-3'
                  )}
                />
                <span className="truncate">{row.category.name}</span>
              </dt>
              <dd className="font-mono text-xs tabular-nums text-ink-3">
                {row.count}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    ) : (
      <EmptyRegion
        title="No topics active yet"
        hint="Notes link to categories. As you log entries across topics, this breakdown fills in."
        href="/admin/notes/create-note"
        cta="Log a note"
      />
    )}
  </Card>
);

export default TopicsPanel;
