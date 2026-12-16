import { categoryIdOf, type IBlogIndexEntry } from '@/lib/blog-reading-order';
import { readingMinutes } from '@/lib/utils';
import type { IBlog } from '@/types';

// `content` stays on the server. Reading time is the only thing the card needs
// from the body, and the public index is ~180 posts.
export const toBlogIndexEntry = (blog: IBlog): IBlogIndexEntry => ({
  id: blog.id,
  title: blog.title,
  excerpt: blog.excerpt ?? '',
  coverImage: blog.coverImage,
  slug: blog.slug,
  category: categoryIdOf(blog.category),
  createdAt: blog.createdAt,
  minutes: readingMinutes(blog.content),
});
