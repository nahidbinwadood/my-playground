'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ICategory } from '@/types';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

const ALL = 'all';

// The category filter runs on the API. When the table owns the refetch it hands
// the value up; otherwise it writes ?category= and lets the router fetch.
const CategoryFilter = ({
  categories,
  onChange,
}: {
  categories: ICategory[];
  onChange?: (category: string | null) => void;
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const value = searchParams.get('category') ?? ALL;

  const handleChange = useCallback(
    (next: string) => {
      if (onChange) {
        onChange(next === ALL ? null : next);
        return;
      }

      const params = new URLSearchParams(searchParams.toString());

      if (next === ALL) params.delete('category');
      else params.set('category', next);

      // a different filter is a different result set — start at the top
      params.delete('page');

      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [onChange, pathname, router, searchParams]
  );

  return (
    <Select value={value} onValueChange={handleChange}>
      <SelectTrigger
        size="sm"
        className="w-[160px] data-[size=sm]:h-10"
      >
        <SelectValue placeholder="All categories" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All categories</SelectItem>
        {categories.map((category) => (
          <SelectItem key={category.id} value={category.id}>
            {category.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default CategoryFilter;
