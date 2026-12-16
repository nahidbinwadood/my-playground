import { getAllPublishedBlogs, singleBlogAction } from '@/actions/blog.action';
import { getAllCategoriesAction } from '@/actions/category.action';
import { readingNeighbors, TBlogNeighbor } from '@/lib/blog-reading-order';
import { IBlog, ICategory } from '@/types';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BlogDetailsMainWrapper from './_components/blog-details-main-wrapper';

export const revalidate = 3600;
export const dynamicParams = true;

type TParams = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    const blogs = await getAllPublishedBlogs();
    return blogs.map((b) => ({ slug: b.slug }));
  } catch {
    return [];
  }
}

// per-post title, description and social card; shares the fetch with the page
// through the data cache
export async function generateMetadata({ params }: TParams): Promise<Metadata> {
  const { slug } = await params;
  const blog = (await singleBlogAction(slug))?.data;

  if (!blog) {
    return { title: 'Post not found — DevPlayground' };
  }

  return {
    title: `${blog.title} — DevPlayground`,
    description: blog.excerpt,
    alternates: { canonical: `/blogs/${blog.slug}` },
    openGraph: {
      type: 'article',
      title: blog.title,
      description: blog.excerpt,
      publishedTime: blog.createdAt,
      images: blog.coverImage ? [blog.coverImage] : undefined,
    },
  };
}

const page = async ({ params }: TParams) => {
  const { slug } = await params;

  const [response, categoryResponse, published] = await Promise.all([
    singleBlogAction(slug),
    getAllCategoriesAction().catch(() => null),
    getAllPublishedBlogs().catch(() => [] as IBlog[]),
  ]);

  // unknown slug or unpublished post: a real 404, not a crashed page
  if (!response?.data) {
    notFound();
  }

  const blog = response.data;
  const categories = categoryResponse?.data ?? [];
  // resolve the post's category to its name and tone — the details page shows
  // nothing rather than a bare id when the list cannot be loaded
  const category: ICategory | undefined = categories.find(
    (item) => item.id === blog.category
  );

  // Same category, same oldest-first order as the index. A failed catalog
  // fetch just omits the links; the post itself still renders.
  const pool = published.some((item) => item.slug === blog.slug)
    ? published
    : [...published, blog];
  const neighbors = readingNeighbors(pool, blog);
  const previous: TBlogNeighbor | null = neighbors.previous;
  const next: TBlogNeighbor | null = neighbors.next;

  return (
    <BlogDetailsMainWrapper
      blog={blog}
      category={category}
      previous={previous}
      next={next}
    />
  );
};

export default page;
