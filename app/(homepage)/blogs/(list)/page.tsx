import { getBlogsPaginated } from '@/actions/blog.action';
import { getAllCategoriesAction } from '@/actions/category.action';
import { ICategory, IBlog } from '@/types';
import AllBlogsMainWrapper from '../_components/all-blogs-main-wrapper';

export const revalidate = 3600;

const page = async () => {
  // First page from the paginated endpoint — the client hydrates from here and
  // then scrolls the rest.
  const response = await getBlogsPaginated({ page: 1, limit: 12 });
  const initialBlogs: IBlog[] = response?.data?.docs ?? [];
  const initialTotalDocs = response?.data?.totalDocs ?? initialBlogs.length;
  const initialHasNext = response?.data?.hasNextPage ?? false;

  // The cards show the category's name and tone; posts store only the id. One
  // public list request, joined locally — the endpoint is unguarded, so this
  // works for signed-out visitors too.
  let categories: ICategory[] = [];

  try {
    const categoryResponse = await getAllCategoriesAction();
    categories = categoryResponse.data ?? [];
  } catch {
    categories = [];
  }

  return (
    <AllBlogsMainWrapper
      initialBlogs={initialBlogs}
      initialTotalDocs={initialTotalDocs}
      initialHasNext={initialHasNext}
      categories={categories}
    />
  );
};

export default page;
