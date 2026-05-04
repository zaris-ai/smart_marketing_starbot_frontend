import type { ElementType } from 'react';
import {
  AtSymbolIcon,
  GlobeAltIcon,
  HashtagIcon,
  HomeIcon,
  KeyIcon,
  ListBulletIcon,
  PencilIcon,
  PencilSquareIcon,
  QuestionMarkCircleIcon,
  SignalIcon,
  UserMinusIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import {
  IconBuildingStore,
  IconImageInPicture,
  IconMail,
  IconUpload,
  IconVideo,
} from '@tabler/icons-react';

export interface MenuItem {
  label: string;
  href?: string;
  icon: ElementType;
  badge?: number;
  section?: 'top' | 'seo' | 'setting' | 'crm' | 'instagram';
}

export const menuItems: MenuItem[] = [
  {
    label: 'داشبورد',
    href: '/dashboard',
    icon: HomeIcon,
    section: 'top',
  },
  {
    label: 'وبلاگ',
    href: '/dashboard/blog',
    icon: PencilIcon,
    section: 'top',
  },
  {
    label: 'جستجوگر',
    href: '/dashboard/searcher',
    icon: GlobeAltIcon,
    section: 'top',
  },
  {
    label: 'تحلیل رقبا',
    href: '/dashboard/competitor',
    icon: SignalIcon,
    section: 'top',
  },
  {
    label: 'مدیریت رقبا',
    href: '/dashboard/manage_competitor',
    icon: UserMinusIcon,
    section: 'top',
  },
  {
    label: 'ترندها',
    href: '/dashboard/trends',
    icon: HashtagIcon,
    section: 'top',
  },
  {
    label: 'آوت‌ریچ',
    href: '/dashboard/outreach',
    icon: AtSymbolIcon,
    section: 'top',
  },
  {
    label: 'کشف مسئله',
    href: '/dashboard/problem_discovery',
    icon: QuestionMarkCircleIcon,
    section: 'top',
  },
  {
    label: 'تحلیل سئو',
    href: '/dashboard/seo',
    icon: ListBulletIcon,
    section: 'seo',
  },
  {
    label: 'کلمات کلیدی سئو',
    href: '/dashboard/seoKeyword',
    icon: KeyIcon,
    section: 'seo',
  },
  {
    label: 'وبلاگ هوشمند',
    href: '/dashboard/smart_blog',
    icon: PencilSquareIcon,
    section: 'seo',
  },
  // {
  //   label: 'فروشگاه‌ها',
  //   href: '/dashboard/stores',
  //   icon: IconBuildingStore,
  //   section: 'setting',
  // },
  {
    label: 'کاربران',
    href: '/dashboard/users',
    icon: UsersIcon,
    section: 'setting',
  },
  {
    label: 'آپلودر',
    href: '/dashboard/uploader',
    icon: IconUpload,
    section: 'setting',
  },
  // {
  //   label: 'ایمیل‌ها',
  //   href: '/dashboard/emails',
  //   icon: IconMail,
  //   section: 'setting',
  // },
  {
    label: 'استوری اینستاگرام',
    href: '/dashboard/instagram',
    icon: IconVideo,
    section: 'instagram',
  },
  {
    label: 'پست اینستاگرام',
    href: '/dashboard/instagram_post',
    icon: IconImageInPicture,
    section: 'instagram',
  },
];