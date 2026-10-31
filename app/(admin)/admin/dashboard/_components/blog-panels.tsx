import { Card, CardHead, Pill } from '@/components/admin/bento';
import CategoryLabel from '@/components/common/category-label';
import { IBlog, ICategory } from '@/types';
import { FilePenLine, Files } from 'lucide-react';
import Link from 'next/link';
import {
  EmptyRegion,
  formatDate,
  PanelAction,
  Unavailable,
} from './dashboard-primitives';

export const DraftsPanel = ({
  blogsUnavailable,
  drafts,
}: {
  blogsUnavailable: boolean;
  drafts: IBlog[];
}) => (
  <Card span={4} medium={12}>
    <CardHead
      icon={FilePenLine}
      tint="amber"
      title="Drafts"
      subtitle="Posts waiting to be published"
      end={
        blogsUnavailable ? undefined : (
          <Pill tone={drafts.length > 0 ? 'warn' : 'neutral'} dot={false}>
            {drafts.length}
          </Pill>
        )
      }
    />

    {blogsUnavailable ? (
      <Unavailable what="posts" />
    ) : drafts.length > 0 ? (
      <ul className="flex flex-1 flex-col">
        {drafts.map((blog) => (
          <li
            key={blog.id}
            className="flex items-center justify-between gap-3 border-t border-line py-2.5 first:border-t-0"
          >
            <div className="min-w-0 flex-1">
              <Link
                href={`/admin/blogs/edit-blog/${blog.slug}`}
                className="block truncate text-[13px] font-semibold text-ink transition-colors hover:text-brand-ink"
              >
                {blog.title}
              </Link>
              <p className="mt-0.5 text-[11.5px] tabular-nums text-ink-3">
                {formatDate(blog.updatedAt)}
              </p>
            </div>
            <Pill tone="warn">Draft</Pill>
          </li>
        ))}
      </ul>
    ) : (
      <EmptyRegion
        title="Nothing in draft"
        hint="Every post is published. Saving one without publishing it queues it here."
      />
    )}
  </Card>
);

export const RecentPostsPanel = ({
  blogsUnavailable,
  publishedCount,
  draftCount,
  recentBlogs,
  categoryById,
}: {
  blogsUnavailable: boolean;
  publishedCount: number;
  draftCount: number;
  recentBlogs: IBlog[];
  categoryById: Map<string, ICategory>;
}) => (
  <Card span={12}>
    <CardHead
      icon={Files}
      tint="green"
      title="Recent posts"
      subtitle="Published writing and open drafts"
      end={
        <>
          {blogsUnavailable ? null : (
            <Pill tone="neutral" dot={false}>
              {publishedCount} published · {draftCount} drafts
            </Pill>
          )}
          <PanelAction href="/admin/blogs">All posts</PanelAction>
        </>
      }
    />

    {blogsUnavailable ? (
      <Unavailable what="posts" />
    ) : recentBlogs.length > 0 ? (
      <ul className="flex flex-1 flex-col">
        {recentBlogs.map((blog) => (
          <li
            key={blog.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line py-2.5 transition-colors hover:bg-paper-2 first:border-t-0"
          >
            <div className="min-w-0 flex-1">
              <Link
                href={`/admin/blogs/edit-blog/${blog.slug}`}
                className="block truncate text-[13px] font-semibold text-ink transition-colors hover:text-brand-ink"
              >
                {blog.title}
              </Link>
              <p className="mt-0.5 truncate text-[11.5px] text-ink-3">
                /blogs/{blog.slug}
              </p>
            </div>

            <CategoryLabel
              className="shrink-0"
              category={categoryById.get(blog.category)}
            />

            <span className="hidden shrink-0 text-xs tabular-nums text-ink-3 sm:block">
              {formatDate(blog.updatedAt)}
            </span>

            <Pill tone={blog.isPublished ? 'good' : 'warn'}>
              {blog.isPublished ? 'Published' : 'Draft'}
            </Pill>
          </li>
        ))}
      </ul>
    ) : (
      <EmptyRegion
        title="No posts yet"
        hint="Nothing has been created. Write the first post and it lands here."
        href="/admin/blogs/create-blog"
        cta="Write a post"
      />
    )}
  </Card>
);
