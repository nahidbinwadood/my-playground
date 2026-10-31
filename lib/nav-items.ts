import {
  BookOpen,
  FilePlus2,
  Globe,
  Home,
  LayoutDashboard,
  LucideIcon,
  NotebookPen,
  Package,
  Plus,
  Tags,
} from 'lucide-react';

export interface INavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  children?: INavItem[];
}

export interface INavGroup {
  title: string | null;
  items: INavItem[];
}

export const navGroups: INavGroup[] = [
  {
    title: null,
    items: [
      {
        title: 'Dashboard',
        href: '/admin/dashboard',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: 'Content',
    items: [
      {
        title: 'Blogs',
        href: '/admin/blogs',
        icon: Package,
      },
      {
        title: 'Notes',
        href: '/admin/notes',
        icon: NotebookPen,
      },
      {
        title: 'Categories',
        href: '/admin/categories',
        icon: Tags,
      },
    ],
  },
];

export const navItems: INavItem[] = navGroups.flatMap((group) => group.items);

export interface IAdminSearchItem extends INavItem {
  group: 'Console' | 'Create' | 'Site';
  keywords?: string;
}

export const adminSearchItems: IAdminSearchItem[] = [
  ...navItems.map((item) => ({ ...item, group: 'Console' as const })),
  {
    title: 'New post',
    href: '/admin/blogs/create-blog',
    icon: FilePlus2,
    group: 'Create',
  },
  {
    title: 'New note',
    href: '/admin/notes/create-note',
    icon: Plus,
    group: 'Create',
  },
  {
    title: 'Public site',
    href: '/',
    icon: Home,
    group: 'Site',
  },
  {
    title: 'Blog reading list',
    href: '/blogs',
    icon: Globe,
    group: 'Site',
  },
  {
    title: 'Study notes',
    href: '/notes',
    icon: BookOpen,
    group: 'Site',
  },
];

export const adminSearchGroups = ['Console', 'Create', 'Site'] as const;
