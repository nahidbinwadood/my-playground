import { getAllPublishedBlogs } from '@/actions/blog.action';
import { getAllCategoriesAction } from '@/actions/category.action';
import { toBlogIndexEntry } from '@/lib/blog-index';
import { ICategory } from '@/types';
import AllBlogsMainWrapper from '../_components/all-blogs-main-wrapper';

export const revalidate = 3600;

const page = async () => {
  // Every published post, paged server-side. The client only receives the
  // card fields, already grouped into topics in reading order.
  const blogs = await getAllPublishedBlogs();
  const posts = blogs.map(toBlogIndexEntry);

  let categories: ICategory[] = [];

  try {
    const categoryResponse = await getAllCategoriesAction();
    categories = categoryResponse.data ?? [];
  } catch {
    categories = [];
  }

  return <AllBlogsMainWrapper posts={posts} categories={categories} />;
};

export default page;
