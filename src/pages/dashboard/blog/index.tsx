import { DashboardLayout } from '@/components/layouts';
import { Button, Input } from '@/components/ui';
import api from '@/lib/axios';
import { withAuth } from '@/utils';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

type BlogCrewFormData = {
  topic: string;
  audience: string;
  tone: string;
  keywords: string;
  min_words: number;
  max_words: number;
};

type BlogResult = {
  runId: string;
  title: string;
  contentMarkdown: string;
  contentHtml: string;
  metaDescription: string;
  excerpt: string;
  suggestedKeywords: string[];
  language: 'fa';
  direction: 'rtl';
  telegramReport?: string;
};

const BlogPage = () => {
  const [serverError, setServerError] = useState('');
  const [result, setResult] = useState<BlogResult | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BlogCrewFormData>({
    defaultValues: {
      topic: '',
      audience: 'مدیران کسب‌وکارهای آنلاین',
      tone: 'شفاف، حرفه‌ای، کاربردی و مستقیم',
      keywords: '',
      min_words: 800,
      max_words: 1200,
    },
  });

  const suggestedKeywords = useMemo(() => {
    if (!result?.suggestedKeywords?.length) return '';
    return result.suggestedKeywords.join('، ');
  }, [result]);

  const onSubmit = async (data: BlogCrewFormData) => {
    try {
      setServerError('');
      setResult(null);

      const keywords = data.keywords
        .split(',')
        .map((keyword) => keyword.trim())
        .filter(Boolean);

      const response = await api.post('/blogs', {
        topic: data.topic,
        audience: data.audience,
        tone: data.tone,
        keywords,
        min_words: Number(data.min_words || 800),
        max_words: Number(data.max_words || 1200),
      });

      setResult(response.data.data);
    } catch (error: any) {
      console.log(error);

      setServerError(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          error?.response?.data?.detail ||
          'اجرای Blog Crew ناموفق بود.'
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="py-8" dir="rtl">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-8">
          <div className="mb-6 text-right">
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              تولید مقاله فارسی
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              موضوع، مخاطب و لحن را وارد کنید تا Crew مقاله فارسی راست‌چین تولید کند.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {serverError && (
              <div className="rounded-lg bg-red-50 px-4 py-3 text-right text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                {serverError}
              </div>
            )}

            <Input
              {...register('topic', {
                required: 'موضوع الزامی است.',
                minLength: {
                  value: 5,
                  message: 'موضوع باید حداقل ۵ کاراکتر باشد.',
                },
              })}
              type="text"
              label="موضوع مقاله"
              placeholder="چگونه فروشگاه اینترنتی خود را با تحلیل داده رشد دهیم؟"
              error={errors.topic?.message}
              dir="rtl"
              autoFocus
            />

            <Input
              {...register('audience', {
                required: 'مخاطب الزامی است.',
              })}
              type="text"
              label="مخاطب هدف"
              placeholder="مدیران فروشگاه‌های آنلاین"
              error={errors.audience?.message}
              dir="rtl"
            />

            <Input
              {...register('tone', {
                required: 'لحن الزامی است.',
              })}
              type="text"
              label="لحن مقاله"
              placeholder="شفاف، حرفه‌ای، کاربردی و مستقیم"
              error={errors.tone?.message}
              dir="rtl"
            />

            <Input
              {...register('keywords')}
              type="text"
              label="کلمات کلیدی"
              placeholder="تحلیل فروشگاه، رشد فروش، داشبورد فروش"
              error={errors.keywords?.message}
              dir="rtl"
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                {...register('min_words', {
                  valueAsNumber: true,
                  min: {
                    value: 300,
                    message: 'حداقل کلمات باید بیشتر از ۳۰۰ باشد.',
                  },
                })}
                type="number"
                label="حداقل کلمات"
                error={errors.min_words?.message}
                dir="ltr"
              />

              <Input
                {...register('max_words', {
                  valueAsNumber: true,
                  min: {
                    value: 500,
                    message: 'حداکثر کلمات باید بیشتر از ۵۰۰ باشد.',
                  },
                })}
                type="number"
                label="حداکثر کلمات"
                error={errors.max_words?.message}
                dir="ltr"
              />
            </div>

            <div className="flex justify-start">
              <Button type="submit" isLoading={isSubmitting}>
                تولید مقاله
              </Button>
            </div>
          </form>

          {result && (
            <div className="mt-10 space-y-6 text-right" dir="rtl">
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-800 dark:bg-gray-950">
                <p className="mb-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                  عنوان مقاله
                </p>

                <h2 className="text-xl font-semibold leading-8 text-gray-900 dark:text-white">
                  {result.title}
                </h2>

                {result.excerpt && (
                  <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-300">
                    {result.excerpt}
                  </p>
                )}

                {result.metaDescription && (
                  <div className="mt-4 rounded-xl bg-white p-4 dark:bg-gray-900">
                    <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                      Meta Description
                    </p>
                    <p className="text-sm leading-7 text-gray-700 dark:text-gray-300">
                      {result.metaDescription}
                    </p>
                  </div>
                )}

                {suggestedKeywords && (
                  <div className="mt-4 rounded-xl bg-white p-4 dark:bg-gray-900">
                    <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                      کلمات کلیدی پیشنهادی
                    </p>
                    <p className="text-sm leading-7 text-gray-700 dark:text-gray-300">
                      {suggestedKeywords}
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    پیش‌نمایش مقاله
                  </h2>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400">
                    فارسی / RTL
                  </span>
                </div>

                <div
                  className="prose prose-gray max-w-none text-right leading-8 dark:prose-invert prose-headings:text-right prose-p:text-right prose-li:text-right"
                  dir="rtl"
                  lang="fa"
                  dangerouslySetInnerHTML={{ __html: result.contentHtml }}
                />
              </div>

              <details className="rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-800 dark:bg-gray-950">
                <summary className="cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-300">
                  نمایش Markdown خام
                </summary>

                <pre
                  className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl border border-gray-200 bg-white p-4 text-right text-sm leading-7 text-gray-800 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200"
                  dir="rtl"
                >
                  {result.contentMarkdown}
                </pre>
              </details>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export const getServerSideProps = withAuth();

export default BlogPage;