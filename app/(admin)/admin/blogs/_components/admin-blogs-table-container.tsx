'use client';

import { toggleBlogStatus } from '@/actions/blog.action';
import { DataTable } from '@/components/tables/data-table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  PaginationData,
  TableQueryChange,
} from '@/components/tables/data-table-types';
import { IBlog, ICategory } from '@/types';
import { FileText, Loader2, Plus } from 'lucide-react';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { deleteBlog } from '@/actions/blog.action';
import { adminBlogsColumn } from './column';
import CategoryFilter from './category-filter';

const AdminBlogsTableContainer = ({
  blogs,
  categories,
  paginationData,
  hasAnyPosts,
  loading,
  onQueryChange,
  onPaginationChange,
  onCategoryChange,
  onReload,
}: {
  blogs: IBlog[];
  categories: ICategory[];
  paginationData: PaginationData;
  hasAnyPosts: boolean;
  loading: boolean;
  onQueryChange: (updates: TableQueryChange) => void;
  onPaginationChange: (pagination: { page: number; pageSize: number }) => void;
  onCategoryChange: (category: string | null) => void;
  onReload: () => void;
}) => {
  const [open, setOpen] = useState(false);
  const [toggleOpen, setToggleOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<IBlog | null>(null);
  const [toggleItem, setToggleItem] = useState<IBlog | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (isPending || !selectedItem) return;

    startTransition(async () => {
      try {
        const response = await deleteBlog(selectedItem?.id);
        if (response.success) {
          toast.success(response.message || 'Blog deleted successfully');
          onReload();
        } else {
          toast.error(response.message || 'Failed to delete the blog');
        }
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to delete the blog';
        toast.error(message);
      } finally {
        setSelectedItem(null);
        setOpen(false);
      }
    });
  };

  const handleToggleStatus = () => {
    if (isPending || !toggleItem) return;

    const newStatus = toggleItem.isPublished ? 'DRAFT' : 'PUBLISHED';

    startTransition(async () => {
      try {
        const response = await toggleBlogStatus(toggleItem.id, newStatus);
        if (response.success) {
          toast.success(response.message || `Blog ${newStatus === 'PUBLISHED' ? 'published' : 'unpublished'} successfully`);
          onReload();
        } else {
          toast.error(response.message || 'Failed to update blog status');
        }
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to update blog status';
        toast.error(message);
      } finally {
        setToggleItem(null);
        setToggleOpen(false);
      }
    });
  };

  // An empty page means two different things now that search and the category
  // filter run on the API: "nothing written yet" or "nothing matches". Only the
  // first earns the write-your-first-post card; the second keeps the table so
  // its toolbar stays available to clear the filter.
  const showFirstPostCard = !hasAnyPosts;

  return (
    <section aria-busy={loading}>
      {!showFirstPostCard ? (
        <DataTable
          toolbar={{
            enableSearch: true,
            searchPlaceholder: 'Search posts…',
            searchKey: 'search',
            enableReset: true,
            customFilters: [
              {
                queryKey: 'category',
                component: (
                  <CategoryFilter
                    categories={categories}
                    onChange={onCategoryChange}
                  />
                ),
              },
            ],
          }}
          // server-paginated: one page per request, and the API has no sort
          // param, so column headers are labels rather than dead buttons
          paginationData={paginationData}
          onPaginationChange={onPaginationChange}
          onQueryChange={onQueryChange}
          // Only the table body goes to skeleton; the page header, stats,
          // toolbar and pager stay mounted while the next page is fetched.
          loading={loading}
          enableSorting={false}
          columns={adminBlogsColumn({
            // the blog stores only the category id — resolve name and tone
            // from the list of categories the page already loaded
            categoryById: new Map(
              categories.map((category) => [category.id, category])
            ),
            setSelectedItem,
            setOpen,
            setToggleItem,
            setToggleOpen,
          })}
          data={blogs}
          tableTitle="All posts"
          tableDescription="Drafts stay out of the public list until you publish them."
          emptyMessage="No posts match this view. Clear the search or the category filter to see more."
        />
      ) : (
        <div className="rounded-[18px] border border-line bg-card px-5 py-16 text-center shadow-card sm:px-8">
          <span
            aria-hidden="true"
            className="mx-auto flex size-11 items-center justify-center rounded-xl bg-signal-wash text-brand-ink"
          >
            <FileText className="size-5" />
          </span>
          <h2 className="mt-4 text-lg font-semibold tracking-[-0.01em] text-ink">
            No posts yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-ink-3">
            Nothing has been written here. Posts you publish appear at /blogs;
            drafts stay private until then.
          </p>
          <Button variant="outline" asChild className="mt-5">
            <Link href="/admin/blogs/create-blog">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Write a post
            </Link>
          </Button>
        </div>
      )}

      {/* Delete confirmation */}
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-semibold tracking-tight">
              Delete this post?
            </AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{selectedItem?.title}&quot; will be removed for good. There
              is no undo.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep post</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isPending}
              className="bg-fail text-white hover:bg-fail/90"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Deleting
                </span>
              ) : (
                'Delete post'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Publish / unpublish confirmation */}
      <AlertDialog open={toggleOpen} onOpenChange={setToggleOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-semibold tracking-tight">
              {toggleItem?.isPublished ? 'Unpublish this post?' : 'Publish this post?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {toggleItem?.isPublished
                ? `\u201c${toggleItem?.title}\u201d will be moved back to drafts and will no longer be visible at /blogs.`
                : `\u201c${toggleItem?.title}\u201d will be published and become visible at /blogs.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleToggleStatus}
              disabled={isPending}
              className={
                toggleItem?.isPublished
                  ? 'bg-warn text-white hover:bg-warn/90'
                  : 'bg-ok text-white hover:bg-ok/90'
              }
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Updating
                </span>
              ) : toggleItem?.isPublished ? (
                'Unpublish'
              ) : (
                'Publish'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};

export default AdminBlogsTableContainer;
