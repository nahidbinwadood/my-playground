import Link from 'next/link';
import { readingMinutes } from '@/lib/utils';
import { IBlog, ICategory } from '@/types';
import { ImageWithLoader } from '@/components/ui/image-with-loader';
import CategoryLabel from '@/components/common/category-label';

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

// The whole card is one link — nothing interactive is nested inside it.
const BlogCard = ({
  blog,
  category,
  minutes,
}: {
  blog: Pick<IBlog, 'title' | 'excerpt' | 'coverImage' | 'createdAt' | 'slug'> & {
    content?: string;
  };
  category?: ICategory;
  // Precomputed when the list omits `content`, so the index does not ship
  // every post body to the browser.
  minutes?: number;
}) => {
  const readMinutes = minutes ?? readingMinutes(blog.content);

  return (
    <Link href={`/blogs/${blog.slug}`} className="group block h-full rounded-lg">
      <article className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card transition-[border-color,translate] duration-300 ease-out group-hover:-translate-y-0.5 group-hover:border-foreground/25">
        <div className="relative aspect-[16/10] overflow-hidden border-b border-line">
          <ImageWithLoader
            src={blog.coverImage}
            alt={`Cover image for ${blog.title}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>

        <div className="flex flex-1 flex-col gap-2 p-3.5">
          <div className="flex items-center gap-2">
            <CategoryLabel category={category} />
            <span className="label-mono text-[0.6875rem] truncate">
              {readMinutes} min
            </span>
          </div>

          <h3 className="line-clamp-2 font-sans text-sm font-semibold leading-snug">
            {blog.title}
          </h3>

          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {blog.excerpt}
          </p>

          <div className="mt-auto border-t border-line pt-1.5">
            <time
              dateTime={blog.createdAt}
              className="font-mono text-[0.625rem] tabular-nums text-muted-foreground"
            >
              {formatDate(blog.createdAt)}
            </time>
          </div>
        </div>
      </article>
    </Link>
  );
};

export default BlogCard;
