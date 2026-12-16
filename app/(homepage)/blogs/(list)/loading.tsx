// Lives in a (list) route group so this skeleton wraps /blogs only. Wrapping
// /blogs/[slug] too would stream that page and turn notFound() into a 200.
import { Skeleton } from '@/components/ui/skeleton';
import BlogSkeleton from '../_components/blog-skeleton';

const Loading = () => {
  return (
    <section className="relative">
      <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="max-w-xl">
          <Skeleton className="h-3 w-14 rounded-sm" />
          <Skeleton className="mt-2 h-8 w-64 max-w-full rounded-sm sm:h-9" />
          <div className="mt-2 space-y-2">
            <Skeleton className="h-4 w-full max-w-md rounded-sm" />
            <Skeleton className="h-4 w-4/5 max-w-sm rounded-sm" />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-x-6 gap-y-1 border-t border-line pt-4">
          <Skeleton className="h-4 w-24 rounded-sm" />
          <Skeleton className="h-4 w-32 rounded-sm" />
        </div>

        <div className="mt-5 max-w-md">
          <Skeleton className="mb-1 h-3 w-12 rounded-sm" />
          <Skeleton className="h-9 w-full rounded-md" />
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-7 w-24 rounded-sm" />
          ))}
        </div>

        <div className="mt-8">
          <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
            <div>
              <Skeleton className="h-7 w-32 rounded-sm" />
              <Skeleton className="mt-2 h-4 w-64 max-w-full rounded-sm" />
            </div>
            <Skeleton className="h-3 w-20 rounded-sm" />
          </div>
          <div className="mt-5">
            <BlogSkeleton count={8} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Loading;
