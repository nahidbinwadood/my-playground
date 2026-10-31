'use client';

import { Bento, Card, Kpi } from '@/components/admin/bento';
import {
  CircleCheck,
  FilePenLine,
  Files,
  Layers,
  Percent,
  Sigma,
} from 'lucide-react';

// Counted by the API over the whole collection, not over the rows on screen, so
// the figures stay correct while the table is paginated or filtered.
const AdminBlogsStatsContainer = ({
  totals,
  categoryCount,
}: {
  totals: { total: number; published: number; drafts: number };
  categoryCount: number;
}) => {
  const stats = totals;
  const publishedRate =
    stats.total > 0 ? Math.round((stats.published / stats.total) * 100) : null;
  const perCategory =
    categoryCount > 0 ? (stats.total / categoryCount).toFixed(1) : null;

  return (
    <Bento>
      <Card span={4}>
        <Kpi
          label="All posts"
          value={stats.total}
          icon={Files}
          tint="accent"
          foot="Drafts and published together"
        />
      </Card>
      <Card span={4}>
        <Kpi
          label="Published"
          value={stats.published}
          icon={CircleCheck}
          tint="green"
          tone="ok"
          foot="Readable at /blogs"
        />
      </Card>
      <Card span={4}>
        <Kpi
          label="Drafts"
          value={stats.drafts}
          icon={FilePenLine}
          tint="amber"
          tone={stats.drafts > 0 ? 'warn' : 'ink'}
          foot="Not public yet"
        />
      </Card>
      <Card span={4}>
        <Kpi
          label="Published rate"
          value={publishedRate === null ? '—' : `${publishedRate}%`}
          icon={Percent}
          tint="green"
          tone="ok"
          foot="Of every post written"
        />
      </Card>
      <Card span={4}>
        <Kpi
          label="Categories"
          value={categoryCount}
          icon={Layers}
          tint="violet"
          foot="Topics in the taxonomy"
        />
      </Card>
      <Card span={4}>
        <Kpi
          label="Posts per category"
          value={perCategory === null ? '—' : perCategory}
          icon={Sigma}
          tint="slate"
          foot={
            categoryCount > 0
              ? `Across ${categoryCount} ${categoryCount === 1 ? 'category' : 'categories'}`
              : 'No categories yet'
          }
        />
      </Card>
    </Bento>
  );
};

export default AdminBlogsStatsContainer;
