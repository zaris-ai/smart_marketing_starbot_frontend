import { DashboardLayout } from '@/components/layouts';
import { Button } from '@/components/ui';
import api from '@/lib/axios';
import { withAuth } from '@/utils';
import { useEffect, useState, type FormEvent } from 'react';

type PostSlide = {
  slide: number;
  visual: string;
  headline: string;
  body_text: string;
  design_direction: string;
};

type InstagramPostIdea = {
  id: string;
  title: string;
  post_type: string;
  angle: string;
  objective: string;
  hook: string;
  slides: PostSlide[];
  creative_prompt: string;
  caption: string;
  cta: string;
  hashtags: string[];
  production_notes: string[];
};

type InstagramPostRun = {
  _id: string;
  runId: string;
  campaign_title: string;
  platform: string;
  format: string;
  strategy_summary: string;
  brand_name: string;
  product_or_service: string;
  app_website_url: string;
  shopify_app_store_url: string;
  target_audience: string;
  campaign_goal: string;
  campaign_name: string;
  brand_voice: string;
  offer: string;
  key_message: string;
  visual_style: string;
  language: string;
  number_of_ideas: number;
  post_format: string;
  notes: string;
  ideas: InstagramPostIdea[];
  markdown?: string;
  createdAt: string;
  updatedAt: string;
};

type InstagramPostForm = {
  target_audience: string;
  campaign_goal: string;
  campaign_name: string;
  brand_voice: string;
  offer: string;
  key_message: string;
  visual_style: string;
  language: string;
  number_of_ideas: number;
  post_format: string;
  notes: string;
};

const APP_CONTEXT = {
  brand_name: 'Starbot',
  app_website_url: 'https://starbot.ir/',
  shopify_app_store_url: 'https://starbot.ir/',
  product_or_service:
    'استاربات یک دستیار هوشمند فروش و پشتیبانی برای فروشگاه‌های آنلاین، مارکت‌پلیس‌ها و کسب‌وکارهایی مثل دیجی‌کالا، ترب/ترب، و فروشگاه‌های اینترنتی مستقل است که به افزایش پاسخ‌گویی، راهنمایی مشتری، پیشنهاد محصول و بهبود تبدیل کمک می‌کند.',
};

const initialForm: InstagramPostForm = {
  target_audience:
    'مدیران فروشگاه‌های آنلاین، فروشندگان دیجی‌کالا، فروشگاه‌های فعال در ترب/ترب و تیم‌های فروش و پشتیبانی که می‌خواهند با کمک هوش مصنوعی فروش و پاسخ‌گویی را بهتر مدیریت کنند',
  campaign_goal: 'افزایش آگاهی از برند و جذب لید برای استفاده از استاربات',
  campaign_name: 'فروشگاهت همیشه پاسخ‌گو باشد',
  brand_voice: 'حرفه‌ای، مستقیم، کاربردی، قابل اعتماد و نتیجه‌محور',
  offer: 'بازدید از starbot.ir و دریافت مشاوره یا شروع استفاده از استاربات',
  key_message:
    'استاربات به فروشگاه‌های آنلاین کمک می‌کند سریع‌تر پاسخ بدهند، بهتر محصول پیشنهاد کنند و فرصت‌های فروش را از دست ندهند.',
  visual_style:
    'طراحی مدرن SaaS فارسی، داشبورد تمیز، تصویرسازی فروشگاه آنلاین، کارت‌های پیام‌رسانی، المان‌های هوش مصنوعی، خوانایی بالا و مناسب اینستاگرام فارسی',
  language: 'Persian',
  number_of_ideas: 5,
  post_format: 'carousel',
  notes:
    'روی فروشگاه‌های آنلاین، دیجی‌کالا، ترب/ترب، پاسخ‌گویی هوشمند، پیشنهاد محصول، کاهش فشار تیم پشتیبانی، افزایش اعتماد مشتری و جلوگیری از از دست رفتن فروش تمرکز کن.',
};

const inputClass =
  'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-right text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-800 dark:bg-gray-900 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-950';

const labelClass =
  'mb-2 block text-right text-sm font-medium text-gray-800 dark:text-gray-200';

const formatDate = (value?: string) => {
  if (!value) return '—';

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleString('fa-IR');
};

const InstagramPostIdeasPage = () => {
  const [form, setForm] = useState<InstagramPostForm>(initialForm);
  const [runs, setRuns] = useState<InstagramPostRun[]>([]);
  const [selectedRun, setSelectedRun] = useState<InstagramPostRun | null>(null);
  const [selectedIdeaIndex, setSelectedIdeaIndex] = useState(0);

  const [loadingRuns, setLoadingRuns] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const selectedIdea = selectedRun?.ideas?.[selectedIdeaIndex] || null;

  const updateField = <K extends keyof InstagramPostForm>(
    field: K,
    value: InstagramPostForm[K]
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = () => {
    if (!form.target_audience.trim()) return 'مخاطب هدف الزامی است.';
    if (!form.campaign_goal.trim()) return 'هدف کمپین الزامی است.';

    if (form.number_of_ideas < 1 || form.number_of_ideas > 10) {
      return 'تعداد ایده‌ها باید بین ۱ تا ۱۰ باشد.';
    }

    if (!['carousel', 'single_image', 'reel_cover'].includes(form.post_format)) {
      return 'فرمت پست باید یکی از carousel، single_image یا reel_cover باشد.';
    }

    return '';
  };

  const loadRuns = async () => {
    try {
      setLoadingRuns(true);
      setError('');

      const response = await api.get('/instagram-post-agent/post-ideas', {
        params: {
          page: 1,
          limit: 20,
        },
      });

      const items: InstagramPostRun[] = response?.data?.data?.items || [];

      setRuns(items);

      if (!selectedRun && items.length > 0) {
        setSelectedRun(items[0]);
        setSelectedIdeaIndex(0);
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          err?.message ||
          'خطا در دریافت کمپین‌های قبلی اینستاگرام.'
      );
    } finally {
      setLoadingRuns(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setGenerating(true);
      setError('');

      const response = await api.post('/instagram-post-agent/post-ideas', form);
      const data: InstagramPostRun = response?.data?.data;

      if (!data || !Array.isArray(data.ideas)) {
        throw new Error('پاسخ ایجنت اینستاگرام معتبر نیست.');
      }

      setRuns((prev) => [data, ...prev]);
      setSelectedRun(data);
      setSelectedIdeaIndex(0);
    } catch (err: any) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          err?.message ||
          'خطا در تولید ایده‌های پست اینستاگرام.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleReset = () => {
    setForm(initialForm);
    setError('');
  };

  const handleSelectRun = (run: InstagramPostRun) => {
    setSelectedRun(run);
    setSelectedIdeaIndex(0);
  };

  const handleDeleteRun = async () => {
    if (!selectedRun?._id) return;

    try {
      setDeleting(true);
      setError('');

      await api.delete(`/instagram-post-agent/post-ideas/${selectedRun._id}`);

      setRuns((prev) => {
        const nextRuns = prev.filter((item) => item._id !== selectedRun._id);
        setSelectedRun(nextRuns[0] || null);
        setSelectedIdeaIndex(0);
        return nextRuns;
      });
    } catch (err: any) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          err?.message ||
          'خطا در حذف کمپین اینستاگرام.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const copyToClipboard = async (value: string) => {
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
    } catch {
      setError('کپی متن انجام نشد.');
    }
  };

  useEffect(() => {
    loadRuns();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
          <div className="text-right">
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              ایجنت ایده‌پردازی پست اینستاگرام استاربات
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              تولید، ذخیره و بررسی ایده‌های پست و کاروسل اینستاگرام برای معرفی استاربات.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 dark:border-gray-800 dark:bg-gray-800">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {runs.length} اجرای ذخیره‌شده
              </p>
            </div>

            <Button type="button" onClick={loadRuns} disabled={loadingRuns || generating}>
              {loadingRuns ? 'در حال دریافت...' : 'به‌روزرسانی'}
            </Button>
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-right text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
            {error}
          </div>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
          <div className="space-y-6">
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 text-right shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  کمپین جدید پست اینستاگرام
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  کانتکست محصول ثابت است و هر خروجی تولیدشده در MongoDB ذخیره می‌شود.
                </p>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
                <p className="text-sm font-semibold text-blue-900 dark:text-blue-200">
                  کانتکست ثابت محصول
                </p>

                <div className="mt-3 space-y-2 text-sm text-blue-800 dark:text-blue-300">
                  <p>
                    <span className="font-medium">برند:</span>{' '}
                    {APP_CONTEXT.brand_name}
                  </p>

                  <p>
                    <span className="font-medium">محصول/سرویس:</span>{' '}
                    {APP_CONTEXT.product_or_service}
                  </p>

                  <p>
                    <span className="font-medium">وب‌سایت:</span>{' '}
                    <a
                      href={APP_CONTEXT.app_website_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block underline"
                      dir="ltr"
                    >
                      {APP_CONTEXT.app_website_url}
                    </a>
                  </p>

                  <p>
                    <span className="font-medium">لینک مرجع:</span>{' '}
                    <a
                      href={APP_CONTEXT.shopify_app_store_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block underline"
                      dir="ltr"
                    >
                      {APP_CONTEXT.shopify_app_store_url}
                    </a>
                  </p>
                </div>
              </div>

              <div>
                <label className={labelClass}>مخاطب هدف *</label>
                <textarea
                  className={inputClass}
                  rows={3}
                  value={form.target_audience}
                  onChange={(event) =>
                    updateField('target_audience', event.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>هدف کمپین *</label>
                <input
                  className={inputClass}
                  value={form.campaign_goal}
                  onChange={(event) =>
                    updateField('campaign_goal', event.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>فرمت پست</label>
                <select
                  className={inputClass}
                  value={form.post_format}
                  onChange={(event) => updateField('post_format', event.target.value)}
                >
                  <option value="carousel">کاروسل</option>
                  <option value="single_image">تک‌تصویر</option>
                  <option value="reel_cover">کاور ریلز</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>نام کمپین</label>
                <input
                  className={inputClass}
                  value={form.campaign_name}
                  onChange={(event) =>
                    updateField('campaign_name', event.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>لحن برند</label>
                <input
                  className={inputClass}
                  value={form.brand_voice}
                  onChange={(event) => updateField('brand_voice', event.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>پیشنهاد/آفر</label>
                <input
                  className={inputClass}
                  value={form.offer}
                  onChange={(event) => updateField('offer', event.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>پیام کلیدی</label>
                <textarea
                  className={inputClass}
                  rows={3}
                  value={form.key_message}
                  onChange={(event) => updateField('key_message', event.target.value)}
                />
              </div>

              <div>
                <label className={labelClass}>سبک بصری</label>
                <textarea
                  className={inputClass}
                  rows={3}
                  value={form.visual_style}
                  onChange={(event) => updateField('visual_style', event.target.value)}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>زبان خروجی</label>
                  <input
                    className={inputClass}
                    value={form.language}
                    onChange={(event) => updateField('language', event.target.value)}
                  />
                </div>

                <div>
                  <label className={labelClass}>تعداد ایده</label>
                  <input
                    className={inputClass}
                    type="number"
                    min={1}
                    max={10}
                    value={form.number_of_ideas}
                    onChange={(event) =>
                      updateField('number_of_ideas', Number(event.target.value))
                    }
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>یادداشت‌ها</label>
                <textarea
                  className={inputClass}
                  rows={4}
                  value={form.notes}
                  onChange={(event) => updateField('notes', event.target.value)}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={generating}>
                  {generating ? 'در حال تولید...' : 'تولید و ذخیره'}
                </Button>

                <Button type="button" onClick={handleReset} disabled={generating}>
                  بازنشانی فرم
                </Button>
              </div>
            </form>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 text-right shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  اجراهای قبلی
                </h2>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                  ۲۰ مورد آخر
                </span>
              </div>

              {loadingRuns ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  در حال دریافت اجراهای قبلی...
                </p>
              ) : runs.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  هنوز هیچ اجرای ذخیره‌شده‌ای برای پست اینستاگرام وجود ندارد.
                </p>
              ) : (
                <div className="space-y-3">
                  {runs.map((run) => (
                    <button
                      key={run._id}
                      type="button"
                      onClick={() => handleSelectRun(run)}
                      className={`block w-full rounded-xl border p-4 text-right transition hover:border-blue-300 hover:shadow-sm ${
                        selectedRun?._id === run._id
                          ? 'border-blue-400 bg-blue-50 dark:border-blue-700 dark:bg-blue-950/30'
                          : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900'
                      }`}
                    >
                      <h3 className="line-clamp-1 text-sm font-semibold text-gray-900 dark:text-white">
                        {run.campaign_title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-500 dark:text-gray-400">
                        {run.target_audience}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-gray-500 dark:text-gray-400">
                        <span>{run.ideas?.length || 0} ایده</span>
                        <span>{formatDate(run.createdAt)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {generating ? (
              <div className="rounded-2xl border border-gray-200 bg-white p-6 text-right shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  در حال تولید و ذخیره ایده‌های پست اینستاگرام...
                </p>
              </div>
            ) : !selectedRun ? (
              <div className="rounded-2xl border border-gray-200 bg-white p-6 text-right shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  پیش‌نمایش خروجی
                </h2>
                <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                  یک اجرای جدید تولید کنید یا از لیست اجراهای قبلی یک مورد را انتخاب کنید.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl border border-gray-200 bg-white p-6 text-right shadow-sm dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                        {selectedRun.platform} / {selectedRun.format}
                      </p>

                      <h2 className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">
                        {selectedRun.campaign_title}
                      </h2>

                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        تاریخ ایجاد: {formatDate(selectedRun.createdAt)}
                      </p>

                      <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-400">
                        {selectedRun.strategy_summary || 'خلاصه استراتژی برگردانده نشده است.'}
                      </p>
                    </div>

                    <Button type="button" onClick={handleDeleteRun} disabled={deleting}>
                      {deleting ? 'در حال حذف...' : 'حذف'}
                    </Button>
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-4 text-right shadow-sm dark:border-gray-800 dark:bg-gray-900">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                      ایده‌ها
                    </h3>

                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                      مجموعاً {selectedRun.ideas.length}
                    </span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    {selectedRun.ideas.map((idea, index) => (
                      <button
                        key={idea.id || index}
                        type="button"
                        onClick={() => setSelectedIdeaIndex(index)}
                        className={`rounded-xl border p-4 text-right transition hover:border-blue-300 hover:shadow-sm ${
                          selectedIdeaIndex === index
                            ? 'border-blue-400 bg-blue-50 dark:border-blue-700 dark:bg-blue-950/30'
                            : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900'
                        }`}
                      >
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                          ایده {index + 1} / {idea.post_type}
                        </p>

                        <h4 className="mt-1 line-clamp-2 text-sm font-semibold text-gray-900 dark:text-white">
                          {idea.title}
                        </h4>

                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-500 dark:text-gray-400">
                          {idea.hook}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedIdea ? (
                  <div className="space-y-6">
                    <div className="rounded-2xl border border-gray-200 bg-white p-6 text-right shadow-sm dark:border-gray-800 dark:bg-gray-900">
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                            ایده انتخاب‌شده
                          </p>

                          <h3 className="mt-2 text-xl font-semibold text-gray-900 dark:text-white">
                            {selectedIdea.title}
                          </h3>
                        </div>

                        <Button
                          type="button"
                          onClick={() => copyToClipboard(selectedIdea.creative_prompt)}
                        >
                          کپی پرامپت طراحی
                        </Button>
                      </div>

                      <div className="mt-5 grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
                          <p className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                            زاویه پیام
                          </p>
                          <p className="mt-2 text-sm leading-6 text-gray-800 dark:text-gray-200">
                            {selectedIdea.angle || '—'}
                          </p>
                        </div>

                        <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
                          <p className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                            هدف
                          </p>
                          <p className="mt-2 text-sm leading-6 text-gray-800 dark:text-gray-200">
                            {selectedIdea.objective || '—'}
                          </p>
                        </div>

                        <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
                          <p className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                            هوک
                          </p>
                          <p className="mt-2 text-sm leading-6 text-gray-800 dark:text-gray-200">
                            {selectedIdea.hook || '—'}
                          </p>
                        </div>

                        <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
                          <p className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                            دعوت به اقدام
                          </p>
                          <p className="mt-2 text-sm leading-6 text-gray-800 dark:text-gray-200">
                            {selectedIdea.cta || '—'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-white p-6 text-right shadow-sm dark:border-gray-800 dark:bg-gray-900">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        اسلایدها
                      </h3>

                      <div className="mt-4 space-y-4">
                        {(selectedIdea.slides || []).map((slide) => (
                          <div
                            key={slide.slide}
                            className="rounded-xl border border-gray-200 p-4 dark:border-gray-800"
                          >
                            <p className="font-semibold text-gray-900 dark:text-white">
                              اسلاید {slide.slide}
                            </p>

                            <div className="mt-3 grid gap-4 md:grid-cols-2">
                              <div>
                                <p className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                                  تصویر/صحنه
                                </p>
                                <p className="mt-1 text-sm leading-6 text-gray-700 dark:text-gray-300">
                                  {slide.visual || '—'}
                                </p>
                              </div>

                              <div>
                                <p className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                                  تیتر
                                </p>
                                <p className="mt-1 text-sm leading-6 text-gray-700 dark:text-gray-300">
                                  {slide.headline || '—'}
                                </p>
                              </div>

                              <div>
                                <p className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                                  متن بدنه
                                </p>
                                <p className="mt-1 text-sm leading-6 text-gray-700 dark:text-gray-300">
                                  {slide.body_text || '—'}
                                </p>
                              </div>

                              <div>
                                <p className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                                  جهت طراحی
                                </p>
                                <p className="mt-1 text-sm leading-6 text-gray-700 dark:text-gray-300">
                                  {slide.design_direction || '—'}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-white p-6 text-right shadow-sm dark:border-gray-800 dark:bg-gray-900">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          پرامپت کامل تولید محتوا/طراحی
                        </h3>

                        <Button
                          type="button"
                          onClick={() => copyToClipboard(selectedIdea.creative_prompt)}
                        >
                          کپی
                        </Button>
                      </div>

                      <pre
                        className="whitespace-pre-wrap rounded-xl bg-gray-950 p-5 text-right text-sm leading-6 text-gray-100"
                        dir="rtl"
                      >
                        {selectedIdea.creative_prompt || '—'}
                      </pre>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                      <div className="rounded-2xl border border-gray-200 bg-white p-6 text-right shadow-sm dark:border-gray-800 dark:bg-gray-900">
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            کپشن
                          </h3>

                          <Button
                            type="button"
                            onClick={() => copyToClipboard(selectedIdea.caption)}
                          >
                            کپی
                          </Button>
                        </div>

                        <p className="text-sm leading-6 text-gray-700 dark:text-gray-300">
                          {selectedIdea.caption || '—'}
                        </p>

                        {selectedIdea.hashtags?.length ? (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {selectedIdea.hashtags.map((hashtag) => (
                              <span
                                key={hashtag}
                                className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                              >
                                {hashtag}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>

                      <div className="rounded-2xl border border-gray-200 bg-white p-6 text-right shadow-sm dark:border-gray-800 dark:bg-gray-900">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          نکات تولید
                        </h3>

                        {selectedIdea.production_notes?.length ? (
                          <ul className="mt-4 space-y-3">
                            {selectedIdea.production_notes.map((note, index) => (
                              <li
                                key={`${note}-${index}`}
                                className="rounded-xl bg-gray-50 p-3 text-sm leading-6 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                              >
                                {note}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                            نکته تولیدی برگردانده نشده است.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export const getServerSideProps = withAuth();

export default InstagramPostIdeasPage;