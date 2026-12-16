'use client';

import { TBlogNeighbor } from '@/lib/blog-reading-order';
import { readingMinutes } from '@/lib/utils';
import { IBlog, ICategory } from '@/types';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { motion, useScroll, useSpring } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import '../markdown-content.css';
import { ImageWithLoader } from '@/components/ui/image-with-loader';
import CategoryLabel from '@/components/common/category-label';

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

// Backend sometimes sends the author as a raw Mongo ObjectId — hide those.
const isRawId = (value?: string) => /^[a-f0-9]{24}$/i.test(value ?? '');

const ReadingNav = ({
  categoryName,
  previous,
  next,
}: {
  categoryName?: string;
  previous: TBlogNeighbor | null;
  next: TBlogNeighbor | null;
}) => {
  if (!previous && !next) return null;

  const where = categoryName ? ` in ${categoryName}` : '';
  const linkClass =
    'group flex flex-col rounded-lg border border-border bg-card px-4 py-3.5 transition-[border-color,translate] duration-300 ease-out hover:-translate-y-0.5 hover:border-foreground/25';

  return (
    <nav
      aria-label={categoryName ? `Posts in ${categoryName}` : 'More posts'}
      className="mb-8 grid gap-3 sm:grid-cols-2"
    >
      {previous ? (
        <Link href={`/blogs/${previous.slug}`} className={linkClass}>
          <span className="label-mono inline-flex items-center gap-1.5">
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Previous{where}
          </span>
          <span className="mt-2 text-sm font-semibold leading-snug">
            {previous.title}
          </span>
        </Link>
      ) : (
        <div className="hidden sm:block" aria-hidden="true" />
      )}
      {next ? (
        <Link
          href={`/blogs/${next.slug}`}
          className={`${linkClass} sm:items-end sm:text-right`}
        >
          <span className="label-mono inline-flex items-center gap-1.5 sm:flex-row-reverse">
            <ArrowRight className="size-3.5" aria-hidden="true" />
            Next{where}
          </span>
          <span className="mt-2 text-sm font-semibold leading-snug">
            {next.title}
          </span>
        </Link>
      ) : null}
    </nav>
  );
};

const BlogDetailsMainWrapper = ({
  blog,
  category,
  previous = null,
  next = null,
}: {
  blog: IBlog;
  category?: ICategory;
  previous?: TBlogNeighbor | null;
  next?: TBlogNeighbor | null;
}) => {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 40,
    restDelta: 0.001,
  });

  const showAuthor = Boolean(blog.author) && !isRawId(blog.author);

  return (
    <>
      {/* Reading progress — the single accent moment on this page. */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-brand"
      />

      <article className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="w-full">
          <Link
            href="/blogs"
            className="label-mono inline-flex items-center gap-2 rounded-sm py-1 transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            /blogs
          </Link>

          <header className="mt-8">
            <div className="label-mono flex flex-wrap items-center gap-x-2.5 gap-y-1">
              {category ? (
                <>
                  <CategoryLabel category={category} />
                  <span aria-hidden="true" className="opacity-40">
                    /
                  </span>
                </>
              ) : null}
              <time dateTime={blog.createdAt} className="tabular-nums">
                {formatDate(blog.createdAt)}
              </time>
              <span aria-hidden="true" className="opacity-40">
                /
              </span>
              <span className="tabular-nums">
                {readingMinutes(blog.content)} min read
              </span>
            </div>

            <h1 className="mt-5 text-balance text-3xl font-semibold leading-[1.12] tracking-[-0.03em] sm:text-4xl md:text-5xl">
              {blog.title}
            </h1>

            {blog.excerpt && (
              <p className="mt-5 text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
                {blog.excerpt}
              </p>
            )}

            {showAuthor && (
              <div className="mt-8 flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface font-mono text-sm font-semibold"
                >
                  {blog.author.trim().charAt(0).toUpperCase()}
                </span>
                <span className="leading-tight">
                  <span className="block text-sm font-semibold">
                    {blog.author}
                  </span>
                  <span className="eyebrow mt-0.5 block">Author</span>
                </span>
              </div>
            )}

            <hr className="mt-8 border-t border-line" />
          </header>
        </div>

        {/* Cover image breaks wider than the reading column. */}
        {blog.coverImage && (
          <figure className="relative mt-10 aspect-video overflow-hidden rounded-lg border border-line">
            <ImageWithLoader
              src={blog.coverImage}
              alt={blog.title}
              fill
              sizes="(max-width: 1024px) 100vw, 960px"
              className="object-cover"
              priority
            />
          </figure>
        )}

        <div className="markdown-content mt-12 w-full">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight]}
          >
            {blog.content}
          </ReactMarkdown>
        </div>

        <footer className="mt-16 w-full border-t border-line pt-8">
          <ReadingNav
            categoryName={category?.name}
            previous={previous}
            next={next}
          />
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <Link
              href="/blogs"
              className="inline-flex items-center gap-2 rounded-sm py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Read the other posts
            </Link>
            {blog.updatedAt && (
              <span className="label-mono tabular-nums">
                Updated {formatDate(blog.updatedAt)}
              </span>
            )}
          </div>
        </footer>
      </article>
    </>
  );
};

export default BlogDetailsMainWrapper;
