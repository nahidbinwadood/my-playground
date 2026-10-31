'use client';

import { getBlogsPaginated } from '@/actions/blog.action';
import PageHeader from '@/components/common/page-header';
import {
  PaginationData,
  TableQueryChange,
} from '@/components/tables/data-table-types';
import { Button } from '@/components/ui/button';
import { IBlog, ICategory } from '@/types';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useRef, useState, useTransition } from 'react';
import { toast } from 'sonner';
import AdminBlogsStatsContainer from './admin-blogs-stats-container';
import AdminBlogsTableContainer from './admin-blogs-table-container';

type TBlogQuery = {
  page: number;
  limit: number;
  search?: string;
  category?: string;
};

type TReadQuery = () => TBlogQuery;

// The URL is the source of truth for a shareable table view; after the first
// render every change is applied with replaceState (no route navigation), so the
// page shell stays put and only the table body swaps to its skeleton.
const readQuery: TReadQuery = () => {
  const params = new URLSearchParams(window.location.search);
  const requestedPage = Number(params.get('page'));
  const requestedLimit = Number(params.get('limit'));

  return {
    page:
      Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1,
    limit:
      Number.isInteger(requestedLimit) && requestedLimit > 0
        ? requestedLimit
        : 10,
    search: params.get('search')?.trim() || undefined,
    category: params.get('category') || undefined,
  };
};

const AdminBlogsMainWrapper = ({
  blogs: initialBlogs,
  categories,
  paginationData: initialPaginationData,
  totals: initialTotals,
}: {
  blogs: IBlog[];
  categories: ICategory[];
  paginationData: PaginationData;
  totals: { total: number; published: number; drafts: number };
}) => {
  const pathname = usePathname();
  const [blogs, setBlogs] = useState(initialBlogs);
  const [paginationData, setPaginationData] = useState(initialPaginationData);
  const [totals, setTotals] = useState(initialTotals);
  const [isFetching, startTransition] = useTransition();

  // Search and filters can fire in quick succession; only the newest response
  // is allowed to write state, so an older request can never clobber a newer one.
  const requestId = useRef(0);

  const syncUrl = useCallback(
    (params: URLSearchParams) => {
      const query = params.toString();
      window.history.replaceState(
        null,
        '',
        query ? `${pathname}?${query}` : pathname
      );
    },
    [pathname]
  );

  const loadPageData = useCallback(async (query: TBlogQuery) => {
    let data = (
      await getBlogsPaginated({ includeDrafts: true, ...query })
    ).data;

    // Deleting the last row of the last page (or tightening a filter) can leave
    // the URL past the end. Pull the real last page instead of showing an empty
    // table.
    let clampedPage: number | null = null;

    if (data.totalPages > 0 && query.page > data.totalPages) {
      data = (
        await getBlogsPaginated({
          includeDrafts: true,
          ...query,
          page: data.totalPages,
        })
      ).data;
      clampedPage = data.page;
    }

    return { data, clampedPage };
  }, []);

  const loadTotals = useCallback(async () => {
    const [all, published] = await Promise.all([
      getBlogsPaginated({ includeDrafts: true, page: 1, limit: 1 }),
      getBlogsPaginated({ page: 1, limit: 1 }),
    ]);

    const total = all.data.totalDocs;
    const publishedCount = published.data.totalDocs;

    return {
      total,
      published: publishedCount,
      drafts: Math.max(0, total - publishedCount),
    };
  }, []);

  const runQuery = useCallback(
    (query: TBlogQuery, refreshTotals = false) => {
      const id = ++requestId.current;

      startTransition(async () => {
        try {
          const { data, clampedPage } = await loadPageData(query);
          if (id !== requestId.current) return;

          if (clampedPage !== null) {
            const params = new URLSearchParams(window.location.search);
            params.set('page', String(clampedPage));
            syncUrl(params);
          }

          setBlogs(data.docs);
          setPaginationData({
            page: data.page,
            limit: data.limit,
            totalDocs: data.totalDocs,
            totalPages: data.totalPages,
          });

          if (refreshTotals) {
            const nextTotals = await loadTotals();
            if (id !== requestId.current) return;
            setTotals(nextTotals);
          }
        } catch (error: unknown) {
          if (id !== requestId.current) return;
          toast.error(
            error instanceof Error
              ? error.message
              : 'Failed to load blog posts'
          );
        }
      });
    },
    [loadPageData, loadTotals, syncUrl]
  );

  const handleQueryChange = useCallback(
    (updates: TableQueryChange) => {
      const params = new URLSearchParams(window.location.search);

      Object.entries(updates).forEach(([key, value]) => {
        if (
          value === null ||
          value === '' ||
          (Array.isArray(value) && value.length === 0)
        ) {
          params.delete(key);
        } else if (Array.isArray(value)) {
          params.delete(key);
          value.forEach((entry) => params.append(key, entry));
        } else {
          params.set(key, value);
        }
      });

      // A new search or filter is a new result set — start at the top.
      if (Object.keys(updates).some((key) => key !== 'page')) {
        params.delete('page');
      }

      syncUrl(params);
      runQuery(readQuery());
    },
    [runQuery, syncUrl]
  );

  const handlePaginationChange = useCallback(
    ({ page, pageSize }: { page: number; pageSize: number }) => {
      const params = new URLSearchParams(window.location.search);
      params.set('page', String(page));
      params.set('limit', String(pageSize));

      syncUrl(params);
      runQuery(readQuery());
    },
    [runQuery, syncUrl]
  );

  const handleCategoryChange = useCallback(
    (category: string | null) => {
      handleQueryChange({ category });
    },
    [handleQueryChange]
  );

  // A write (delete / publish toggle) changes the counters too, so refresh both
  // the visible page and the totals from the API.
  const handleReload = useCallback(() => {
    runQuery(readQuery(), true);
  }, [runQuery]);

  return (
    <div>
      <PageHeader
        title="Blog posts"
        subtitle="Write, edit, and publish posts. Drafts stay out of the public list."
        breadcrumbs={[
          { label: 'Dashboard', href: '/admin/dashboard' },
          { label: 'Blogs' },
        ]}
        action={
          <Button asChild>
            <Link href="/admin/blogs/create-blog">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Write a post
            </Link>
          </Button>
        }
      />

      <div className="space-y-4">
        <AdminBlogsStatsContainer
          totals={totals}
          categoryCount={categories.length}
        />
        <AdminBlogsTableContainer
          blogs={blogs}
          categories={categories}
          paginationData={paginationData}
          hasAnyPosts={totals.total > 0}
          loading={isFetching}
          onQueryChange={handleQueryChange}
          onPaginationChange={handlePaginationChange}
          onCategoryChange={handleCategoryChange}
          onReload={handleReload}
        />
      </div>
    </div>
  );
};

export default AdminBlogsMainWrapper;
