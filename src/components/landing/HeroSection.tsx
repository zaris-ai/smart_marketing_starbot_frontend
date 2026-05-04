import { IconArrowLeft } from '@tabler/icons-react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

export const HeroSection: React.FC = () => {
  const { status } = useSession();

  const isAuthenticated = status === 'authenticated';

  return (
    <section
      dir="rtl"
      className="relative flex min-h-[100vh] items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/30 pt-32 pb-20 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800"
    >
      <div className="absolute inset-0 overflow-hidden opacity-40 dark:opacity-20">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, #e5e7eb 1px, transparent 1px), linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 right-1/4 h-96 w-96 animate-float rounded-full bg-[#0465a0]/10 blur-3xl" />
        <div className="animation-delay-400 absolute bottom-1/4 left-1/4 h-96 w-96 animate-float rounded-full bg-[#f6a332]/10 blur-3xl" />
      </div>

      <div className="container relative z-10 mx-auto px-6 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="animate-fade-in-up space-y-8 text-center opacity-0">
            <div className="mx-auto inline-flex items-center rounded-full border border-[#0465a0]/20 bg-white/70 px-5 py-2 text-sm font-bold text-[#0465a0] shadow-sm backdrop-blur-md dark:bg-gray-900/70">
              پنل مارکتینگ استاربات
            </div>

            <h1 className="mx-auto max-w-5xl text-4xl font-black leading-[1.2] tracking-tight text-gray-900 dark:text-white md:text-5xl lg:text-6xl">
              مدیریت متمرکز فعالیت‌های
              <span className="mt-3 block text-[#0465a0]">
                مارکتینگ استاربات
              </span>
              <span className="mt-3 block text-gray-700 dark:text-gray-300">
                در یک پنل ساده و قابل کنترل
              </span>
            </h1>

            <p className="mx-auto max-w-3xl text-base font-medium leading-8 text-gray-600 dark:text-gray-400 md:text-lg">
              این پنل برای مدیریت، پیگیری و تحلیل فعالیت‌های مارکتینگ استاربات طراحی شده است.
              <br className="hidden md:block" />
              <span className="font-bold text-[#0465a0]">
                کمپین‌ها، محتوا، لیدها و گزارش‌ها را از یک مسیر واحد مدیریت کنید.
              </span>
            </p>

            <div className="animation-delay-400 flex animate-fade-in-up flex-col items-center justify-center gap-4 pt-4 opacity-0 sm:flex-row">
              <Link
                href={isAuthenticated ? '/dashboard' : '/auth/login'}
                className="group relative flex min-w-[220px] items-center justify-center gap-3 overflow-hidden rounded-2xl bg-[#0465a0] px-10 py-4 text-base font-bold text-white shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:bg-[#055a8a]"
              >
                <span>
                  {isAuthenticated ? 'ورود به داشبورد' : 'ورود به پنل'}
                </span>

                <IconArrowLeft
                  className="h-5 w-5 transition-transform duration-300 group-hover:-translate-x-2"
                  stroke={2}
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};