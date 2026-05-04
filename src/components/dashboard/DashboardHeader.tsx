// ============================================
// Dashboard Header - هدر داشبورد
// ============================================

import { ArrowRightOnRectangleIcon, Bars3Icon } from '@heroicons/react/24/outline';
import { useSession } from 'next-auth/react';

interface DashboardHeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  setSidebarOpen: (open: boolean) => void;
  notificationDropdown: boolean;
  setNotificationDropdown: (open: boolean) => void;
  profileDropdown: boolean;
  setProfileDropdown: (open: boolean) => void;
  onLogout: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  setSidebarOpen,
  onLogout,
}) => {
  const { data } = useSession();

  const userName =
    (data?.user as any)?.username ||
    data?.user?.name ||
    data?.user?.email ||
    'کاربر';

  return (
    <header
      dir="rtl"
      className="sticky top-4 z-30 mx-2 h-20 rounded-xl border border-gray-200/50 bg-white shadow-sm backdrop-blur-md dark:border-gray-700/50 dark:bg-gray-900"
    >
      <div className="flex h-full items-center justify-between gap-6 px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl p-2 text-gray-600 transition-all duration-300 hover:scale-105 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 lg:hidden"
            type="button"
            aria-label="باز کردن منو"
          >
            <Bars3Icon className="h-6 w-6" />
          </button>

          <div>
            <h1 className="text-base font-bold text-gray-900 dark:text-white">
              پنل مارکتینگ استاربات
            </h1>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              مدیریت کمپین‌ها، محتوا، لیدها و گزارش‌ها
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">

          <div className="flex items-center gap-2">
            <div className="avatar">
              <div className="w-9 rounded-full ring-2 ring-primary ring-offset-2 ring-offset-base-100">
                <img
                  src="https://img.daisyui.com/images/profile/demo/spiderperson@192.webp"
                  alt="تصویر پروفایل کاربر"
                />
              </div>
            </div>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                {userName}
              </p>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                کاربر پنل
              </p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-bold text-gray-700 transition-all duration-300 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-gray-700 dark:text-gray-300 dark:hover:border-red-900 dark:hover:bg-red-950/30 dark:hover:text-red-400"
            type="button"
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5" />
            <span className="hidden sm:inline">خروج</span>
          </button>
        </div>
      </div>
    </header>
  );
};