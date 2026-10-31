"use client";

import { useEffect, useRef, useState, useCallback } from 'react';
import { IBlog, ICategory } from '@/types';
import { Reveal } from '@/components/home/motion/reveal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import BlogCard from './blog-card';
import BlogSkeleton, { BLOG_GRID_CLASS } from './blog-skeleton';
import { getBlogsPaginated } from '@/actions/blog.action';
import { useDebouncedValue } from '@/hooks/use-debounce';
import { RotateCcw, X } from 'lucide-react';

const PAGE_SIZE = 12;

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

// Newest createdAt across the set — shown as the index's "last update" stat.
const lastUpdated = (posts: IBlog[]) => {
  const newest = posts.reduce<number>((acc, post) => {
    const time = new Date(post.createdAt).getTime();
    return Number.isNaN(time) ? acc : Math.max(acc, time);
  }, 0);
  return newest > 0 ? formatDate(new Date(newest).toISOString()) : null;
};

const CATEGORY_ALL_VALUE = '__all__';

const AllBlogsMainWrapper = ({
  initialBlogs,
  initialTotalDocs,
  initialHasNext,
  categories,
}: {
  initialBlogs: IBlog[];
  initialTotalDocs: number;
  initialHasNext: boolean;
  categories: ICategory[];
}) => {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 350);
  const [categoryFilter, setCategoryFilter] = useState(CATEGORY_ALL_VALUE);
  const [blogs, setBlogs] = useState<IBlog[]>(initialBlogs);
  const [page, setPage] = useState(1);
  const [totalDocs, setTotalDocs] = useState(initialTotalDocs);
  const [hasNext, setHasNext] = useState(initialHasNext);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasFetched, setHasFetched] = useState(initialBlogs.length > 0);
  const [error, setError] = useState<string | null>(null);

  // Keep refs synced to the latest filter values so the stable fetchPage callback
  // always reads current state instead of a stale closure.
  const searchRef = useRef(debouncedSearch);
  const categoryFilterRef = useRef(categoryFilter);
  useEffect(() => { searchRef.current = debouncedSearch; }, [debouncedSearch]);
  useEffect(() => { categoryFilterRef.current = categoryFilter; }, [categoryFilter]);

  const observerRef = useRef<HTMLDivElement>(null);
  // Ignore responses from requests that were superseded by a newer search/filter.
  const requestIdRef = useRef(0);
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  // Stable callback — reads current filter values through refs so it never gets
  // stale when search/categoryFilter change.
  const fetchPage = useCallback(
    async (pageNum: number, append = true) => {
      const requestId = ++requestIdRef.current;
      setLoading(true);
      setError(null);

      try {
        const searchVal = searchRef.current.trim();
        const categoryVal =
          categoryFilterRef.current === CATEGORY_ALL_VALUE
            ? undefined
            : categoryFilterRef.current;

        const res = await getBlogsPaginated({
          page: pageNum,
          limit: PAGE_SIZE,
          search: searchVal || undefined,
          category: categoryVal,
        });

        if (requestId !== requestIdRef.current) return;

        const docs: IBlog[] = res.data?.docs ?? [];
        setBlogs((prev) => (append ? [...prev, ...docs] : docs));
        setTotalDocs(res.data?.totalDocs ?? 0);
        setHasNext(res.data?.hasNextPage ?? false);
        setPage(pageNum);
        setHasFetched(true);
      } catch {
        if (requestId === requestIdRef.current) {
          setError('The blog list could not be loaded. Check your connection and try again.');
          setHasFetched(true);
        }
      } finally {
        if (requestId === requestIdRef.current) setLoading(false);
      }
    },
    []
  );

  // Refetch page 1 from scratch whenever the debounced search or filter changes.
  // The server already supplied page 1, so the first run reuses it instead of
  // blanking the grid and flashing a skeleton on mount.
  const didMountRef = useRef(false);
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      if (initialBlogs.length > 0) return;
    }

    setBlogs([]);
    setPage(1);
    setHasFetched(false);
    setHasNext(false);
    setTotalDocs(0);
    fetchPage(1, false);
  }, [debouncedSearch, categoryFilter, fetchPage, initialBlogs.length]);

  // Infinite scroll: when the sentinel enters the viewport, fetch the next page.
  // Use a ref to always call the latest fetchPage without re-creating the observer.
  const fetchPageRef = useRef(fetchPage);
  fetchPageRef.current = fetchPage;

  useEffect(() => {
    const sentinel = observerRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const { current: fn } = fetchPageRef;
          if (loadingMore || loading || !hasNext) return;
          setLoadingMore(true);
          fn(page + 1, true).finally(() => setLoadingMore(false));
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadingMore, loading, hasNext, page]);

  const latest = lastUpdated(blogs);
  const trimmedSearch = search.trim();
  const activeCategoryName =
    categoryFilter === CATEGORY_ALL_VALUE
      ? null
      : categoryById.get(categoryFilter)?.name ?? null;
  const hasActiveFilters = Boolean(trimmedSearch || activeCategoryName);

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter(CATEGORY_ALL_VALUE);
  };

  const retry = () => {
    setHasFetched(false);
    fetchPage(1, false);
  };

  return (
    <section className="relative">
      <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        {/* Page header — compact */}
        <Reveal className="max-w-xl">
          <p className="font-mono text-[0.6875rem] text-brand-ink">
            /blogs
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
            Engineering notes
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Write-ups on frontend, backend, and JavaScript — kept while building
            the components and form challenges on this site.
          </p>
        </Reveal>

        {/* Index stats */}
        <Reveal delay={0.04}>
          <dl className="mt-6 flex items-center gap-x-6 gap-y-1 border-t border-line pt-4">
            <div className="flex items-baseline gap-2">
              <dt className="eyebrow">Posts</dt>
              <dd className="font-mono text-sm tabular-nums text-foreground">
                {totalDocs}
              </dd>
            </div>
            {latest && (
              <div className="flex items-baseline gap-2">
                <dt className="eyebrow">Last update</dt>
                <dd className="font-mono text-sm tabular-nums text-foreground">
                  {latest}
                </dd>
              </div>
            )}
          </dl>
        </Reveal>

        {/* Filters — tight row */}
        <Reveal delay={0.06}>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-3">
            <div className="flex-1">
              <label
                htmlFor="blog-search"
                className="mb-1 block text-xs font-mono text-muted-foreground"
              >
                Search
              </label>
              <Input
                id="blog-search"
                placeholder="Title or excerpt…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-full rounded-md border-border bg-card px-3 text-sm placeholder:text-muted-foreground focus-visible:border-foreground/40"
              />
            </div>
            <div className="w-full sm:w-36">
              <label
                htmlFor="blog-category"
                className="mb-1 block text-xs font-mono text-muted-foreground"
              >
                Category
              </label>
              <Select
                value={categoryFilter}
                onValueChange={(v) => setCategoryFilter(v)}
              >
                <SelectTrigger
                  id="blog-category"
                  className="h-9 w-full rounded-md border-border bg-card text-sm"
                >
                  <SelectValue placeholder="All topics" />
                </SelectTrigger>
                <SelectContent className="rounded-md border-border bg-card">
                  <SelectItem value={CATEGORY_ALL_VALUE}>All topics</SelectItem>
                  {categories
                    .sort((a, b) => a.order - b.order)
                    .map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Reveal>

        {/* Blog grid */}
        <div className="mt-5">
          {loading && blogs.length === 0 ? (
            <BlogSkeleton count={PAGE_SIZE} />
          ) : error && blogs.length === 0 ? (
            <Reveal>
              <div className="rounded-lg border border-dashed border-line bg-surface px-6 py-16 text-center sm:py-20">
                <p className="eyebrow">Couldn&rsquo;t load</p>
                <h2 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">
                  The blog list is unavailable
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                  {error}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={retry}
                  className="mt-5"
                >
                  <RotateCcw aria-hidden="true" />
                  Try again
                </Button>
              </div>
            </Reveal>
          ) : blogs.length === 0 && hasFetched ? (
            <Reveal>
              <div className="rounded-lg border border-dashed border-line bg-surface px-6 py-16 text-center sm:py-20">
                {hasActiveFilters ? (
                  <>
                    <p className="eyebrow">No matches</p>
                    <h2 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">
                      {trimmedSearch && activeCategoryName
                        ? `Nothing matches “${trimmedSearch}” in ${activeCategoryName}`
                        : trimmedSearch
                          ? `Nothing found for “${trimmedSearch}”`
                          : `No posts in ${activeCategoryName}`}
                    </h2>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                      {trimmedSearch && activeCategoryName
                        ? 'Try a different search term, or clear the category filter to search everything.'
                        : trimmedSearch
                          ? 'Try a different search term or check the spelling.'
                          : 'Clear the category filter to see every post.'}
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearFilters}
                      className="mt-5"
                    >
                      <X aria-hidden="true" />
                      Clear filters
                    </Button>
                  </>
                ) : (
                  <>
                    <p className="eyebrow">Blog</p>
                    <h2 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">
                      No posts yet
                    </h2>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                      Published write-ups will appear here. Check back after the
                      next note is finished.
                    </p>
                  </>
                )}
              </div>
            </Reveal>
          ) : (
            <>
              <div className={BLOG_GRID_CLASS}>
                {blogs.map((blog, i) => (
                  <Reveal key={blog.slug} delay={Math.min(i, 5) * 0.06}>
                    <BlogCard
                      blog={blog}
                      category={categoryById.get(blog.category)}
                    />
                  </Reveal>
                ))}
              </div>

              {/* Infinite scroll loader — same grid and card shape as above */}
              {loadingMore && <BlogSkeleton count={4} className="mt-5" />}
              {error ? (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-muted-foreground">
                  Couldn&rsquo;t load more posts.
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => fetchPage(page + 1, true)}
                    disabled={loading}
                  >
                    <RotateCcw aria-hidden="true" />
                    Try again
                  </Button>
                </div>
              ) : (
                <div ref={observerRef} className="mt-8 h-4" />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default AllBlogsMainWrapper;
