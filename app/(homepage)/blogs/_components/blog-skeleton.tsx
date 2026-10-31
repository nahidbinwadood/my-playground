import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

// One grid definition for the live cards, the in-list loader and the route
// skeleton, so a column count can never drift between them again.
export const BLOG_GRID_CLASS =
  'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4';

/**
 * Single card placeholder — mirrors <BlogCard />: fixed-ratio cover, tight meta
 * row, two-line title, two-line excerpt, date pinned to the bottom.
 */
export const BlogCardSkeleton = ({ className }: { className?: string }) => (
  <div
    className={cn(
      'flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card',
      className
    )}
  >
    <Skeleton className="aspect-[16/10] w-full rounded-none border-b border-line" />

    <div className="flex flex-1 flex-col gap-2 p-3.5">
      {/* Meta row */}
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-16 rounded-sm" />
        <Skeleton className="h-3 w-8 rounded-sm" />
      </div>

      {/* Title — two lines */}
      <div className="space-y-1.5">
        <Skeleton className="h-3.5 w-full rounded-sm" />
        <Skeleton className="h-3.5 w-3/5 rounded-sm" />
      </div>

      {/* Excerpt — two lines */}
      <div className="space-y-1.5">
        <Skeleton className="h-3 w-full rounded-sm" />
        <Skeleton className="h-3 w-4/5 rounded-sm" />
      </div>

      {/* Date row */}
      <div className="mt-auto border-t border-line pt-1.5">
        <Skeleton className="h-2.5 w-20 rounded-sm" />
      </div>
    </div>
  </div>
);

const BlogSkeleton = ({
  count = 12,
  className,
}: {
  count?: number;
  className?: string;
}) => (
  <div className={cn(BLOG_GRID_CLASS, className)}>
    {Array.from({ length: count }).map((_, i) => (
      <BlogCardSkeleton key={i} />
    ))}
  </div>
);

export default BlogSkeleton;
