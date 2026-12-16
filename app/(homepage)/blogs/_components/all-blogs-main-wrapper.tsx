'use client';

import { useMemo, useRef, useState } from 'react';
import { Reveal } from '@/components/home/motion/reveal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  blogMatchesQuery,
  groupBlogsByCategory,
  IBlogIndexEntry,
} from '@/lib/blog-reading-order';
import { cn } from '@/lib/utils';
import { ICategory } from '@/types';
import { X } from 'lucide-react';
import BlogCategorySection from './blog-category-section';

const ALL_TOPICS = 'all';

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

const newestDate = (posts: IBlogIndexEntry[]) => {
  let newest = 0;

  for (const post of posts) {
    const time = Date.parse(post.createdAt);
    if (!Number.isNaN(time) && time > newest) newest = time;
  }

  return newest > 0 ? formatDate(new Date(newest).toISOString()) : null;
};

const FilterChip = ({
  pressed,
  label,
  count,
  onClick,
}: {
  pressed: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) => (
  <button
    type="button"
    aria-pressed={pressed}
    onClick={onClick}
    className={cn(
      'inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
      pressed
        ? 'bg-foreground font-semibold text-background'
        : 'bg-surface text-muted-foreground hover:bg-muted hover:text-foreground'
    )}
  >
    <span>{label}</span>
    <span
      className={cn(
        'font-mono text-[0.6875rem] tabular-nums',
        pressed ? 'text-background/80' : 'text-muted-foreground/75'
      )}
    >
      {count}
    </span>
  </button>
);

const AllBlogsMainWrapper = ({
  posts,
  categories,
}: {
  posts: IBlogIndexEntry[];
  categories: ICategory[];
}) => {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(ALL_TOPICS);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const resultsRef = useRef<HTMLDivElement>(null);

  const catalogGroups = useMemo(
    () => groupBlogsByCategory(posts, categories),
    [posts, categories]
  );
  const matched = useMemo(
    () => posts.filter((post) => blogMatchesQuery(post, search)),
    [posts, search]
  );
  const matchedGroups = useMemo(
    () => groupBlogsByCategory(matched, categories),
    [matched, categories]
  );
  const matchCountById = useMemo(
    () => new Map(matchedGroups.map((group) => [group.id, group.posts.length])),
    [matchedGroups]
  );

  const visibleGroups =
    selected === ALL_TOPICS
      ? matchedGroups
      : matchedGroups.filter((group) => group.id === selected);
  const visiblePosts = visibleGroups.flatMap((group) => group.posts);
  const latest = newestDate(visiblePosts);
  const trimmedSearch = search.trim();
  const activeGroup = catalogGroups.find((group) => group.id === selected);
  const activeCategoryName =
    selected === ALL_TOPICS
      ? null
      : (activeGroup?.category?.name ?? 'Other');
  const hasActiveFilters = Boolean(trimmedSearch || activeCategoryName);

  const selectTopic = (id: string) => {
    setSelected(id);
    setExpanded({});
    const node = resultsRef.current;
    if (!node) return;
    if (node.getBoundingClientRect().top < 80) {
      node.scrollIntoView({ block: 'start' });
    }
  };

  const clearFilters = () => {
    setSearch('');
    setSelected(ALL_TOPICS);
    setExpanded({});
  };

  return (
    <section className="relative">
      <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <Reveal className="max-w-xl">
          <p className="font-mono text-[0.6875rem] text-brand-ink">/blogs</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
            Engineering notes
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Reference material grouped by topic. Inside a topic the posts run
            from oldest to newest — the order they were written to be read.
          </p>
        </Reveal>

        <Reveal delay={0.04}>
          <dl className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-line pt-4">
            <div className="flex items-baseline gap-2">
              <dt className="eyebrow">Posts</dt>
              <dd className="font-mono text-sm tabular-nums text-foreground">
                {posts.length}
              </dd>
            </div>
            {trimmedSearch ? (
              <div className="flex items-baseline gap-2">
                <dt className="eyebrow">Showing</dt>
                <dd className="font-mono text-sm tabular-nums text-foreground">
                  {visiblePosts.length}
                </dd>
              </div>
            ) : null}
            {latest ? (
              <div className="flex items-baseline gap-2">
                <dt className="eyebrow">Last update</dt>
                <dd className="font-mono text-sm tabular-nums text-foreground">
                  {latest}
                </dd>
              </div>
            ) : null}
          </dl>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="mt-5">
            <label
              htmlFor="blog-search"
              className="mb-1 block font-mono text-xs text-muted-foreground"
            >
              Search
            </label>
            <Input
              id="blog-search"
              placeholder="Title or excerpt…"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setExpanded({});
              }}
              className="h-9 w-full rounded-md border-border bg-card px-3 text-sm placeholder:text-muted-foreground focus-visible:border-foreground/40 sm:max-w-md"
            />
          </div>

          {catalogGroups.length > 0 ? (
            <div className="mt-4">
              <p id="blog-topic-label" className="mb-1.5 font-mono text-xs text-muted-foreground">
                Topic
              </p>
              <div
                role="group"
                aria-labelledby="blog-topic-label"
                className="flex flex-wrap gap-1.5"
              >
                <FilterChip
                  pressed={selected === ALL_TOPICS}
                  label="All topics"
                  count={matched.length}
                  onClick={() => selectTopic(ALL_TOPICS)}
                />
                {catalogGroups.map((group) => (
                  <FilterChip
                    key={group.id}
                    pressed={selected === group.id}
                    label={group.category?.name ?? 'Other'}
                    count={matchCountById.get(group.id) ?? 0}
                    onClick={() => selectTopic(group.id)}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </Reveal>

        <div ref={resultsRef} className="mt-8 scroll-mt-20">
          {posts.length === 0 ? (
            <Reveal>
              <div className="rounded-lg border border-dashed border-line bg-surface px-6 py-16 text-center sm:py-20">
                <p className="eyebrow">Blog</p>
                <h2 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">
                  No posts yet
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Published write-ups will appear here. Check back after the
                  next note is finished.
                </p>
              </div>
            </Reveal>
          ) : visibleGroups.length === 0 ? (
            <Reveal>
              <div className="rounded-lg border border-dashed border-line bg-surface px-6 py-16 text-center sm:py-20">
                <p className="eyebrow">No matches</p>
                <h2 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">
                  {trimmedSearch && activeCategoryName
                    ? `Nothing matches “${trimmedSearch}” in ${activeCategoryName}`
                    : trimmedSearch
                      ? `Nothing found for “${trimmedSearch}”`
                      : `No posts in ${activeCategoryName}`}
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                  {trimmedSearch
                    ? 'Try a different search term, or clear the filters to see every topic.'
                    : 'Clear the topic filter to see every post.'}
                </p>
                {hasActiveFilters ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearFilters}
                    className="mt-5"
                  >
                    <X aria-hidden="true" />
                    Clear filters
                  </Button>
                ) : null}
              </div>
            </Reveal>
          ) : (
            <div className="flex flex-col gap-12">
              {visibleGroups.map((group) => (
                <BlogCategorySection
                  key={group.id}
                  group={group}
                  expanded={Boolean(expanded[group.id])}
                  onToggle={(id, next) =>
                    setExpanded((current) => ({ ...current, [id]: next }))
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AllBlogsMainWrapper;
