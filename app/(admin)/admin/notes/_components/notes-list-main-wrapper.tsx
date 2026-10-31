'use client';

import PageHeader from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { INote, ICategory } from '@/types';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useRefreshContext } from '@/providers/refresh-provider';
import { TBlogOption } from '../types';
import NotesListSkeleton from './notes-list-skeleton';
import NotesListStats from './notes-list-stats';
import NotesCardContainer from './notes-card-container';

const NotesListMainWrapper = ({
  notes,
  blogs,
  categories,
  notesUnavailable,
  blogsUnavailable,
  categoriesUnavailable,
}: {
  notes: INote[];
  blogs: TBlogOption[];
  categories: ICategory[];
  notesUnavailable: boolean;
  blogsUnavailable: boolean;
  categoriesUnavailable: boolean;
}) => {
  const { isRefreshing } = useRefreshContext();

  if (isRefreshing) {
    return <NotesListSkeleton />;
  }

  return (
    <div>
      <PageHeader
        title="Notes"
        subtitle="Every takeaway you have written, bodies included. Drafts stay admin-only; complete notes appear on /notes."
        breadcrumbs={[
          { label: 'Dashboard', href: '/admin/dashboard' },
          { label: 'Notes' },
        ]}
        action={
          <Button asChild>
            <Link href="/admin/notes/create-note">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Log a note
            </Link>
          </Button>
        }
      />

      {notesUnavailable ? (
        <div className="rounded-[18px] border border-line bg-card px-5 py-12 text-center shadow-card">
          <p className="text-sm font-semibold text-warn-ink">
            Could not load notes
          </p>
          <p className="mx-auto mt-1 max-w-md text-[13px] text-ink-3">
            The API did not respond, so this feed is empty because the data is
            missing, not because nothing has been written.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <NotesListStats notes={notes} />

          <NotesCardContainer
            notes={notes}
            blogs={blogs}
            categories={categories}
            blogsUnavailable={blogsUnavailable}
            categoriesUnavailable={categoriesUnavailable}
          />
        </div>
      )}
    </div>
  );
};

export default NotesListMainWrapper;
