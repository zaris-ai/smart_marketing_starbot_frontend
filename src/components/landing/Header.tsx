import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

export const LandingHeader: React.FC = () => {
  const { status } = useSession();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      dir="rtl"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-white/95 shadow-sm backdrop-blur-xl dark:bg-gray-900/95'
          : 'bg-transparent'
      }`}
    >
      <nav className="container mx-auto px-6 lg:px-12">
        <div className="flex h-20 items-center justify-between">
          <Link href="/" className="group relative flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#0465a0] to-[#1D3D6B] opacity-50 blur-lg transition-opacity duration-300 group-hover:opacity-75" />

              <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0465a0] to-[#1D3D6B] shadow-xl transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6">
                <span className="text-2xl font-black text-white">S</span>
              </div>
            </div>

            <div className="hidden sm:block">
              <h1
                className={`text-2xl font-black transition-colors duration-300 ${
                  scrolled
                    ? 'text-gray-900 dark:text-white'
                    : 'text-gray-900 dark:text-white'
                }`}
              >
                استاربات
              </h1>

              <p
                className={`text-xs font-medium transition-colors duration-300 ${
                  scrolled
                    ? 'text-gray-500 dark:text-gray-400'
                    : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                پنل مارکتینگ
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            {status === 'authenticated' ? (
              <Link
                href="/dashboard"
                className="hidden rounded-xl px-6 py-2.5 font-bold text-gray-800 transition-all duration-300 hover:scale-105 hover:text-[#0465a0] dark:text-gray-300 dark:hover:text-[#5aa7d6] md:block"
              >
                ورود به پنل
              </Link>
            ) : (
              <Link
                href="/auth/login"
                className="hidden rounded-xl px-6 py-2.5 font-bold text-gray-800 transition-all duration-300 hover:scale-105 hover:text-[#0465a0] dark:text-gray-300 dark:hover:text-[#5aa7d6] md:block"
              >
                ورود
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};