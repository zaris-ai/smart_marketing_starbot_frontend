import { DashboardLayout } from '@/components/layouts';
import { Button } from '@/components/ui';
import api from '@/lib/axios';
import { withAuth } from '@/utils';
import { useEffect, useMemo, useState } from 'react';

type SeoAuditDoc = {
  _id: string;
  title: string;
  websiteUrl: string;
  html: string;
  status: 'success' | 'failed';
  error?: string | null;
  generatedAt: string;
  createdAt: string;
  updatedAt: string;
};

const WEBSITE_URL = 'https://starbot.ir/';

const SeoAuditPage = () => {
  const [serverError, setServerError] = useState('');
  const [html, setHtml] = useState('');
  const [latestDoc, setLatestDoc] = useState<SeoAuditDoc | null>(null);
  const [isLoadingLatest, setIsLoadingLatest] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasResult = useMemo(() => html.trim().length > 0, [html]);

  const fetchLatest = async () => {
    try {
      setIsLoadingLatest(true);
      setServerError('');

      const response = await api.get('/seo-audit/latest');
      const doc = response?.data?.data || null;

      setLatestDoc(doc);
      setHtml(doc?.html || '');
    } catch (error: any) {
      console.log(error);
      setServerError(
        error?.response?.data?.message ||
          error?.response?.data?.detail ||
          error?.response?.data?.error ||
          'دریافت آخرین گزارش سئو ناموفق بود.'
      );
    } finally {
      setIsLoadingLatest(false);
    }
  };

  useEffect(() => {
    fetchLatest();
  }, []);

  const onRunCrew = async () => {
    try {
      setIsSubmitting(true);
      setServerError('');

      const response = await api.post('/seo-audit/run');
      const doc = response?.data?.data || null;

      setLatestDoc(doc);
      setHtml(doc?.html || '');
    } catch (error: any) {
      console.log(error);
      setServerError(
        error?.response?.data?.message ||
          error?.response?.data?.detail ||
          error?.response?.data?.error ||
          'اجرای کروی بررسی سئو ناموفق بود.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="py-8" dir="rtl">
        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  گزارش سئوی Starbot
                </h1>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  آخرین گزارش ذخیره‌شده را ببینید یا یک بررسی جدید برای سایت Starbot ایجاد کنید.
                </p>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400" dir="ltr">
                  Website: {WEBSITE_URL}
                </p>

                {latestDoc?.generatedAt && (
                  <p className="mt-3 text-xs text-gray-400 dark:text-gray-500">
                    آخرین تولید:{' '}
                    {new Date(latestDoc.generatedAt).toLocaleString('fa-IR')}
                  </p>
                )}
              </div>

              <Button type="button" onClick={onRunCrew} isLoading={isSubmitting}>
                ایجاد گزارش سئو
              </Button>
            </div>

            {serverError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
                {serverError}
              </div>
            )}
          </div>

          {isLoadingLatest && (
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div className="animate-pulse space-y-4">
                <div className="h-8 w-64 rounded bg-gray-200 dark:bg-gray-800" />
                <div className="grid gap-4 md:grid-cols-4">
                  <div className="h-24 rounded-2xl bg-gray-200 dark:bg-gray-800" />
                  <div className="h-24 rounded-2xl bg-gray-200 dark:bg-gray-800" />
                  <div className="h-24 rounded-2xl bg-gray-200 dark:bg-gray-800" />
                  <div className="h-24 rounded-2xl bg-gray-200 dark:bg-gray-800" />
                </div>
                <div className="h-64 rounded-2xl bg-gray-200 dark:bg-gray-800" />
              </div>
            </div>
          )}

          {!isLoadingLatest && hasResult && (
            <div
              className="rounded-xl bg-white p-4 shadow-sm dark:bg-gray-900"
              dir="rtl"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          )}

          {!isLoadingLatest && !hasResult && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center shadow-sm dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                هنوز گزارشی ذخیره نشده است
              </h2>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                یک بار روی دکمه ایجاد گزارش بزنید تا گزارش سئوی Starbot در MongoDB ذخیره شود.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export const getServerSideProps = withAuth();

export default SeoAuditPage;