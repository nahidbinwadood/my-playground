import { getBlogsPaginated } from '@/actions/blog.action';
import { getAllCategoriesAction } from '@/actions/category.action';
import { ICategory } from '@/types';
import { redirect } from 'next/navigation';
import AdminBlogsMainWrapper from './_components/admin-blogs-main-wrapper';

// Mirrors the choices in data-table-pagination so a limit from the URL is always
// one the pager can represent.
const PAGE_SIZES = [10, 20, 30, 40, 50];
const DEFAULT_LIMIT = 10;

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const single = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };

  const requestedPage = Number(single('page'));
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const requestedLimit = Number(single('limit'));
  const limit = PAGE_SIZES.includes(requestedLimit)
    ? requestedLimit
    : DEFAULT_LIMIT;
  const search = single('search')?.trim() || undefined;
  const category = single('category') || undefined;

  // Paging, search and the category filter all run on the API. The only extra
  // reads are two limit=1 calls for the counters, so opening this page never
  // downloads the whole table.
  const [pageResponse, totalsResponse, publishedResponse] = await Promise.all([
    getBlogsPaginated({ includeDrafts: true, page, limit, search, category }),
    getBlogsPaginated({ includeDrafts: true, page: 1, limit: 1 }),
    getBlogsPaginated({ page: 1, limit: 1 }),
  ]);

  const pageData = pageResponse.data;

  // Deleting the last row of the last page, or tightening a filter, can leave
  // the URL pointing past the end. Send the reader to the real last page.
  if (pageData.totalPages > 0 && page > pageData.totalPages) {
    const next = new URLSearchParams();
    if (search) next.set('search', search);
    if (category) next.set('category', category);
    next.set('page', String(pageData.totalPages));
    next.set('limit', String(limit));
    redirect(`/admin/blogs?${next.toString()}`);
  }

  // The row shows the category's name and tone, but the blog only stores its id.
  // One list request joined locally beats populating on every call; a failure
  // degrades to "no category shown", which the cell already handles.
  let categories: ICategory[] = [];

  try {
    const categoryResponse = await getAllCategoriesAction();
    categories = categoryResponse.data ?? [];
  } catch {
    categories = [];
  }

  const total = totalsResponse.data.totalDocs;
  const published = publishedResponse.data.totalDocs;

  return (
    <AdminBlogsMainWrapper
      blogs={pageData.docs}
      categories={categories}
      paginationData={{
        page: pageData.page,
        limit: pageData.limit,
        totalDocs: pageData.totalDocs,
        totalPages: pageData.totalPages,
      }}
      totals={{
        total,
        published,
        drafts: Math.max(0, total - published),
      }}
    />
  );
}
