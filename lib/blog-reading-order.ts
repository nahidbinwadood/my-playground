import type { IBlog, ICategory } from '../types';

// Card fields for the public index. The post body is not one of them.
export type IBlogIndexEntry = {
  id: string;
  title: string;
  excerpt: string;
  coverImage: string;
  slug: string;
  category: string;
  createdAt: string;
  minutes: number;
};

export type TBlogNeighbor = {
  slug: string;
  title: string;
};

type TOrderedPost = {
  category: string;
  createdAt: string;
  slug: string;
};

export type TBlogGroup<T extends TOrderedPost> = {
  id: string;
  category: ICategory | null;
  posts: T[];
};

// The API sometimes returns a category id and sometimes the populated document.
export const categoryIdOf = (category: unknown): string => {
  if (typeof category === 'string') return category;
  if (category && typeof category === 'object') {
    const record = category as { id?: unknown; _id?: unknown };
    if (typeof record.id === 'string' && record.id) return record.id;
    if (typeof record._id === 'string' && record._id) return record._id;
  }
  return '';
};

export const normalizeBlog = (blog: IBlog): IBlog => ({
  ...blog,
  category: categoryIdOf(blog.category),
});

// The posts were dated on purpose: ascending createdAt is the reading order.
// A missing date sorts last so it cannot pretend to be the start of a topic.
export const compareReadingOrder = (
  a: { createdAt: string; slug: string },
  b: { createdAt: string; slug: string }
) => {
  const aTime = Date.parse(a.createdAt);
  const bTime = Date.parse(b.createdAt);
  const aMs = Number.isNaN(aTime) ? Number.POSITIVE_INFINITY : aTime;
  const bMs = Number.isNaN(bTime) ? Number.POSITIVE_INFINITY : bTime;
  if (aMs !== bMs) return aMs - bMs;
  return a.slug.localeCompare(b.slug);
};

export const groupBlogsByCategory = <T extends TOrderedPost>(
  posts: T[],
  categories: ICategory[]
): TBlogGroup<T>[] => {
  const buckets = new Map<string, T[]>();

  for (const post of posts) {
    const id = post.category || 'other:uncategorized';
    const bucket = buckets.get(id);
    if (bucket) bucket.push(post);
    else buckets.set(id, [post]);
  }

  for (const bucket of buckets.values()) bucket.sort(compareReadingOrder);

  const ordered = [...categories].sort(
    (a, b) => a.order - b.order || a.name.localeCompare(b.name)
  );

  const groups: TBlogGroup<T>[] = [];

  for (const category of ordered) {
    const bucket = buckets.get(category.id);
    if (!bucket?.length) continue;
    groups.push({ id: category.id, category, posts: bucket });
    buckets.delete(category.id);
  }

  for (const [id, bucket] of [...buckets.entries()].sort(([a], [b]) =>
    a.localeCompare(b)
  )) {
    if (!bucket.length) continue;
    groups.push({ id, category: null, posts: bucket });
  }

  return groups;
};

export const readingNeighbors = <
  T extends TOrderedPost & { title: string },
>(
  posts: T[],
  current: { slug: string; category: string }
): { previous: TBlogNeighbor | null; next: TBlogNeighbor | null } => {
  const category = categoryIdOf(current.category);
  if (!category) return { previous: null, next: null };

  const same = posts
    .filter((post) => categoryIdOf(post.category) === category)
    .sort(compareReadingOrder);
  const index = same.findIndex((post) => post.slug === current.slug);
  if (index < 0) return { previous: null, next: null };

  const toNeighbor = (post: T | undefined): TBlogNeighbor | null =>
    post ? { slug: post.slug, title: post.title } : null;

  return {
    previous: toNeighbor(same[index - 1]),
    next: toNeighbor(same[index + 1]),
  };
};

export const blogMatchesQuery = (
  post: { title?: string; excerpt?: string },
  query: string
) => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return (
    (post.title ?? '').toLowerCase().includes(needle) ||
    (post.excerpt ?? '').toLowerCase().includes(needle)
  );
};
