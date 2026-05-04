import { DashboardLayout } from '@/components/layouts';
import { Button } from '@/components/ui';
import api from '@/lib/axios';
import { withAuth } from '@/utils';
import { useEffect, useMemo, useState } from 'react';

type SeoKeywordOpportunityDoc = {
  _id: string;
  websiteUrl: string;
  brandName: string;
  tone: string;
  maxKeywords: number;
  crewName: string;
  resultContent: string;
  tasksOutput: string[];
  status: 'success' | 'failed';
  rawResponse?: any;
  createdAt: string;
  updatedAt: string;
};

const WEBSITE_URL = 'https://starbot.ir/';
const BRAND_NAME = 'Starbot';

const SeoKeywordOpportunityPage = () => {
  const [serverError, setServerError] = useState('');
  const [html, setHtml] = useState('');
  const [latestDoc, setLatestDoc] = useState<SeoKeywordOpportunityDoc | null>(null);
  const [isLoadingLatest, setIsLoadingLatest] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasResult = useMemo(() => html.trim().length > 0, [html]);

  const fetchLatest = async () => {
    try {
      setIsLoadingLatest(true);
      setServerError('');

      const response = await api.get('/seo-keyword-opportunity/latest');
      const doc = response?.data?.data || null;

      setLatestDoc(doc);
      setHtml(doc?.resultContent || '');
    } catch (error: any) {
      console.log(error);
      setServerError(
        error?.response?.data?.message ||
          error?.response?.data?.detail ||
          error?.response?.data?.error ||
          'دریافت آخرین گزارش فرصت کلمات کلیدی با خطا مواجه شد.'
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

      const response = await api.post('/seo-keyword-opportunity', {
        website_url: WEBSITE_URL,
        brand_name: BRAND_NAME,
        tone: 'فارسی، اجرایی، تحلیلی و مناسب مدیران فروشگاه‌های آنلاین',
        max_keywords: 16,
      });

      const doc = response?.data?.data || null;

      setLatestDoc(doc);
      setHtml(doc?.resultContent || '');
    } catch (error: any) {
      console.log(error);
      setServerError(
        error?.response?.data?.message ||
          error?.response?.data?.detail ||
          error?.response?.data?.error ||
          'اجرای Crew فرصت کلمات کلیدی با خطا مواجه شد.'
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
                  فرصت‌های کلمات کلیدی سئو
                </h1>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  ابتدا آخرین گزارش ذخیره‌شده نمایش داده می‌شود. سپس می‌توانید یک گزارش جدید برای Starbot ایجاد و ذخیره کنید.
                </p>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  وب‌سایت: {WEBSITE_URL}
                </p>

                {latestDoc?.brandName && (
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    برند: {latestDoc.brandName}
                  </p>
                )}

                {latestDoc?.maxKeywords ? (
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    حداکثر کلمات کلیدی بررسی‌شده: {latestDoc.maxKeywords}
                  </p>
                ) : null}

                {latestDoc?.createdAt && (
                  <p className="mt-3 text-xs text-gray-400 dark:text-gray-500">
                    آخرین تولید: {new Date(latestDoc.createdAt).toLocaleString('fa-IR')}
                  </p>
                )}
              </div>

              <Button type="button" onClick={onRunCrew} isLoading={isSubmitting}>
                ایجاد گزارش کلمات کلیدی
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
                <div className="h-8 w-72 rounded bg-gray-200 dark:bg-gray-800" />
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
              dangerouslySetInnerHTML={{ __html: html }}
            />
          )}

          {!isLoadingLatest && !hasResult && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center shadow-sm dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                هنوز گزارشی ذخیره نشده است
              </h2>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                با اجرای Crew، گزارش فرصت‌های کلمات کلیدی Starbot تولید و در MongoDB ذخیره می‌شود.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export const getServerSideProps = withAuth();

export default SeoKeywordOpportunityPage;