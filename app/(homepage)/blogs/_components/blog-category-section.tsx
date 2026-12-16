'use client';

import { useRef } from 'react';
import { Reveal } from '@/components/home/motion/reveal';
import { Button } from '@/components/ui/button';
import { IBlogIndexEntry, TBlogGroup } from '@/lib/blog-reading-order';
import BlogCard from './blog-card';
import { BLOG_GRID_CLASS } from './blog-skeleton';

// Three rows of the four-column grid. The rest of a long topic (Node.js is
// over a hundred posts) stays one click away, in the same order.
export const BLOG_SECTION_PREVIEW = 12;

const BlogCategorySection = ({
  group,
  expanded,
  onToggle,
}: {
  group: TBlogGroup<IBlogIndexEntry>;
  expanded: boolean;
  onToggle: (id: string, expand: boolean) => void;
}) => {
  const ref = useRef<HTMLElement>(null);
  const name = group.category?.name ?? 'Other';
  const posts = expanded
    ? group.posts
    : group.posts.slice(0, BLOG_SECTION_PREVIEW);
  const canToggle = group.posts.length > BLOG_SECTION_PREVIEW;
  const headingId = `topic-heading-${group.id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;

  const toggle = () => {
    const next = !expanded;
    if (!next) ref.current?.scrollIntoView({ block: 'start' });
    onToggle(group.id, next);
  };

  return (
    <section
      ref={ref}
      aria-labelledby={headingId}
      className="scroll-mt-20"
    >
      <header className="flex flex-col gap-2 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2
              id={headingId}
              className="text-xl font-semibold tracking-[-0.02em] sm:text-2xl"
            >
              {name}
            </h2>
            <span className="font-mono text-sm tabular-nums text-muted-foreground">
              {group.posts.length}
            </span>
          </div>
          {group.category?.description ? (
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {group.category.description}
            </p>
          ) : null}
        </div>
        <p className="label-mono shrink-0">Oldest first</p>
      </header>

      <div className={`${BLOG_GRID_CLASS} mt-5`}>
        {posts.map((blog, index) => (
          <Reveal
            key={blog.slug}
            delay={Math.min(index, 5) * 0.06}
            className="h-full"
          >
            <BlogCard
              blog={blog}
              category={group.category ?? undefined}
              minutes={blog.minutes}
            />
          </Reveal>
        ))}
      </div>

      {canToggle ? (
        <div className="mt-5 flex justify-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={expanded}
            onClick={toggle}
          >
            {expanded ? 'Show fewer' : `Show all ${group.posts.length}`}
          </Button>
        </div>
      ) : null}
    </section>
  );
};

export default BlogCategorySection;
