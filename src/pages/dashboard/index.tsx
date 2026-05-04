import { DashboardLayout } from '@/components/layouts';
import { Button } from '@/components/ui';
import api from '@/lib/axios';
import { withAuth } from '@/utils';
import { useEffect, useState } from 'react';

const DashboardHomePage = () => {
  const [html, setHtml] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');

  const formatDate = (date?: string) => {
    if (!date) return '—';

    return new Date(date).toLocaleString('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const loadLatestDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/dashboard');
      const data = response?.data?.data;

      setHtml(data?.html || '');
      setLastUpdated(data?.createdAt || '');
    } catch (err: any) {
      setError(
        err?.response?.data?.error ||
          err?.message ||
          'خطا در دریافت آخرین داشبورد ذخیره‌شده'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateDashboard = async () => {
    try {
      setGenerating(true);
      setError('');

      const response = await api.post('/dashboard/generate');
      const data = response?.data?.data;

      setHtml(data?.html || '');
      setLastUpdated(data?.createdAt || '');
    } catch (err: any) {
      setError(
        err?.response?.data?.error ||
          err?.message ||
          'خطا در تولید داشبورد جدید'
      );
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    loadLatestDashboard();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              داشبورد
            </h1>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              آخرین داشبورد تولیدشده برای پنل مارکتینگ استاربات
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-2 dark:border-gray-800 dark:bg-gray-800">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                آخرین بروزرسانی
              </p>

              <p className="mt-1 text-sm font-bold text-gray-900 dark:text-white">
                {formatDate(lastUpdated)}
              </p>
            </div>

            <Button
              onClick={handleGenerateDashboard}
              disabled={generating}
            >
              {generating ? 'در حال تولید...' : 'تولید داشبورد جدید'}
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              در حال دریافت آخرین داشبورد...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
            {error}
          </div>
        ) : html ? (
          <div
            className="rounded-xl bg-white p-4 shadow-sm dark:bg-gray-900"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              هنوز داشبوردی تولید نشده است. برای ساخت داشبورد، روی دکمه تولید داشبورد جدید کلیک کنید.
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export const getServerSideProps = withAuth();

export default DashboardHomePage;