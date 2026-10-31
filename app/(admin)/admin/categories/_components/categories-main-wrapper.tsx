'use client';

import PageHeader from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { useRefreshContext } from '@/providers/refresh-provider';
import { ICategory } from '@/types';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import CategoriesTableContainer from './categories-table-container';
import CategoryFormDialog from './category-form-dialog';
import CategoriesSkeleton from './categories-skeleton';

const CategoriesMainWrapper = ({
  categories,
  unavailable,
}: {
  categories: ICategory[];
  unavailable: boolean;
}) => {
  const [createOpen, setCreateOpen] = useState(false);
  const { isRefreshing } = useRefreshContext();

  if (isRefreshing) {
    return <CategoriesSkeleton />;
  }

  return (
    <div>
      <PageHeader
        title="Categories"
        subtitle="The topic axis for blogs and notes. Rename one here and every card, table and tracker follows."
        breadcrumbs={[
          { label: 'Dashboard', href: '/admin/dashboard' },
          { label: 'Categories' },
        ]}
        action={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New category
          </Button>
        }
      />

      {unavailable ? (
        <div className="rounded-[18px] border border-line bg-card px-5 py-12 text-center shadow-card">
          <p className="text-sm font-semibold text-warn-ink">
            Could not load categories
          </p>
          <p className="mx-auto mt-1 max-w-md text-[13px] text-ink-3">
            The API did not respond, so this table is empty because the data is
            missing, not because nothing exists.
          </p>
        </div>
      ) : (
        <CategoriesTableContainer categories={categories} />
      )}

      <CategoryFormDialog
        category={null}
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </div>
  );
};

export default CategoriesMainWrapper;
