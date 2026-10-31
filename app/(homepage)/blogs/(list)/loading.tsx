// Lives in a (list) route group so this skeleton wraps /blogs only. Wrapping
// /blogs/[slug] too would stream that page and turn notFound() into a 200.
import { Skeleton } from '@/components/ui/skeleton';
import BlogSkeleton from '../_components/blog-skeleton';

const Loading = () => {
  return (
    <section className="relative">
      <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        {/* Page header */}
        <div className="max-w-xl">
          <Skeleton className="h-3 w-14 rounded-sm" />
          <Skeleton className="mt-2 h-8 w-64 max-w-full rounded-sm sm:h-9" />
          <div className="mt-2 space-y-2">
            <Skeleton className="h-4 w-full max-w-md rounded-sm" />
            <Skeleton className="h-4 w-4/5 max-w-sm rounded-sm" />
          </div>
        </div>

        {/* Index stats */}
        <div className="mt-6 flex items-center gap-x-6 gap-y-1 border-t border-line pt-4">
          <Skeleton className="h-4 w-24 rounded-sm" />
          <Skeleton className="h-4 w-32 rounded-sm" />
        </div>

        {/* Filters */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-3">
          <div className="flex-1">
            <Skeleton className="mb-1 h-3 w-12 rounded-sm" />
            <Skeleton className="h-9 w-full rounded-md" />
          </div>
          <div className="w-full sm:w-36">
            <Skeleton className="mb-1 h-3 w-16 rounded-sm" />
            <Skeleton className="h-9 w-full rounded-md" />
          </div>
        </div>

        {/* Blog grid */}
        <div className="mt-5">
          <BlogSkeleton count={12} />
        </div>
      </div>
    </section>
  );
};

export default Loading;
