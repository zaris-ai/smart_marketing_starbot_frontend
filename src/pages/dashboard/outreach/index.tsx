import { DashboardLayout } from '@/components/layouts';
import { Button, Input } from '@/components/ui';
import api from '@/lib/axios';
import { withAuth } from '@/utils';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

type StoreOutreachFormData = {
  website_url: string;
  store_name: string;
  manager_name: string;
  tone: string;
  email_goal: string;
  notes: string;
  force_refresh: boolean;
};

type SelectedStore = {
  _id: string;
  name: string;
  domain: string;
  country?: string;
  contactName?: string;
  contactEmail?: string;
  notes?: string;
  isActive: boolean;
};

type StoreOutreachResult = {
  _id?: string;
  title?: string;
  websiteUrl?: string;
  normalizedWebsiteUrl?: string;
  storeName?: string;
  managerName?: string;
  crewName?: string;
  analysis?: {
    title?: string;
    store?: {
      name?: string;
      website_url?: string;
      summary?: string;
      observed_signals?: string[];
      blind_spots?: string[];
    };
    app_fit?: {
      overall_fit?: 'high' | 'medium' | 'low';
      fit_score?: number;
      reasons?: string[];
      use_cases?: string[];
      pitch_angles?: string[];
      risks?: string[];
      confidence_notes?: string;
    };
    email?: {
      subject?: string;
      preview_line?: string;
      body?: string;
    };
    sources?: string[];
  };
  email?: {
    subject?: string;
    previewLine?: string;
    body?: string;
  };
  rawResult?: any;
  status?: 'success' | 'failed';
  generatedAt?: string;
  createdAt?: string;
  updatedAt?: string;
};

const defaultFormValues: StoreOutreachFormData = {
  website_url: '',
  store_name: '',
  manager_name: '',
  tone: 'مستقیم، حرفه‌ای و تجاری',
  email_goal: 'گرفتن یک جلسه کوتاه برای معرفی Starbot',
  notes: '',
  force_refresh: false,
};

const translateFit = (fit?: string) => {
  if (fit === 'high') return 'بالا';
  if (fit === 'medium') return 'متوسط';
  if (fit === 'low') return 'پایین';
  return 'نامشخص';
};

const StoreOutreachPage = () => {
  const router = useRouter();
  const { storeId } = router.query;

  const [serverError, setServerError] = useState('');
  const [result, setResult] = useState<StoreOutreachResult | null>(null);
  const [isCached, setIsCached] = useState(false);
  const [selectedStore, setSelectedStore] = useState<SelectedStore | null>(null);
  const [isStoreLoading, setIsStoreLoading] = useState(true);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StoreOutreachFormData>({
    defaultValues: defaultFormValues,
  });

  useEffect(() => {
    if (!router.isReady) return;

    if (!storeId || typeof storeId !== 'string') {
      setIsStoreLoading(false);
      return;
    }

    const fetchStore = async () => {
      try {
        setIsStoreLoading(true);

        const response = await api.get(`/stores/${storeId}`);
        const store = response?.data?.data?.store;

        if (!store) {
          toast.error('فروشگاه پیدا نشد.');
          setIsStoreLoading(false);
          return;
        }

        setSelectedStore(store);

        setValue('website_url', store.domain || '');
        setValue('store_name', store.name || '');
        setValue('manager_name', store.contactName || '');
        setValue('notes', store.notes || '');
      } catch (error: any) {
        const message =
          error?.response?.data?.error ||
          error?.response?.data?.message ||
          error?.response?.data?.detail ||
          'بارگذاری اطلاعات فروشگاه ناموفق بود.';

        toast.error(message);
      } finally {
        setIsStoreLoading(false);
      }
    };

    fetchStore();
  }, [router.isReady, storeId, setValue]);

  const onSubmit = async (data: StoreOutreachFormData) => {
    try {
      setServerError('');
      setResult(null);
      setIsCached(false);

      const response = await api.post('/store-outreach', {
        website_url: data.website_url,
        store_name: data.store_name,
        manager_name: data.manager_name,
        tone: data.tone,
        email_goal: data.email_goal,
        notes: data.notes,
        force_refresh: data.force_refresh,
      });

      setResult(response.data.data);
      setIsCached(Boolean(response.data.cached));
      toast.success('تحلیل ارتباط با فروشگاه با موفقیت انجام شد.');
    } catch (error: any) {
      const message =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        'اجرای کرو ارتباط با فروشگاه ناموفق بود.';

      setServerError(message);
      toast.error(message);
    }
  };

  const clearSelectedStore = () => {
    setSelectedStore(null);
    setResult(null);
    setIsCached(false);
    setServerError('');

    reset(defaultFormValues);

    toast.success('فروشگاه انتخاب‌شده از این صفحه حذف شد.');
  };

  const handleRemoveStoreFromPage = () => {
    if (!selectedStore) return;

    toast.dismiss();

    toast(`فروشگاه "${selectedStore.name}" از این صفحه حذف شود؟`, {
      description:
        'این کار فقط فروشگاه انتخاب‌شده را از همین صفحه پاک می‌کند و چیزی از دیتابیس حذف نمی‌شود.',
      action: {
        label: 'حذف',
        onClick: () => {
          clearSelectedStore();
        },
      },
      cancel: {
        label: 'انصراف',
        onClick: () => {},
      },
      duration: 10000,
    });
  };

  const analysis = result?.analysis;
  const analyzedStore = analysis?.store;
  const appFit = analysis?.app_fit;
  const email = analysis?.email || result?.email;

  return (
    <DashboardLayout>
      <div className="py-8" dir="rtl">
        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                اجرای کرو ارتباط با فروشگاه
              </h1>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                فروشگاه یا مارکت‌پلیس انتخاب‌شده را تحلیل کن و یک ایمیل معرفی شخصی‌سازی‌شده برای Starbot بساز.
              </p>
            </div>

            {isStoreLoading ? (
              <div className="flex items-center justify-center py-10">
                <span className="loading loading-spinner loading-md" />
              </div>
            ) : selectedStore ? (
              <div className="mb-8 rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-800 dark:bg-gray-950">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    فروشگاه انتخاب‌شده
                  </h2>

                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        selectedStore.isActive
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                          : 'bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                      }`}
                    >
                      {selectedStore.isActive ? 'فعال' : 'غیرفعال'}
                    </span>

                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={handleRemoveStoreFromPage}
                    >
                      حذف از صفحه
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 text-sm text-gray-700 dark:text-gray-300 md:grid-cols-2 xl:grid-cols-3">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">نام فروشگاه</p>
                    <p className="mt-1">{selectedStore.name || 'نامشخص'}</p>
                  </div>

                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">دامنه</p>
                    <p className="mt-1 break-all" dir="ltr">{selectedStore.domain || 'N/A'}</p>
                  </div>

                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">کشور</p>
                    <p className="mt-1">{selectedStore.country || 'نامشخص'}</p>
                  </div>

                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">نام مخاطب</p>
                    <p className="mt-1">{selectedStore.contactName || 'نامشخص'}</p>
                  </div>

                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">ایمیل مخاطب</p>
                    <p className="mt-1 break-all" dir="ltr">{selectedStore.contactEmail || 'N/A'}</p>
                  </div>

                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">شناسه فروشگاه</p>
                    <p className="mt-1 break-all" dir="ltr">{selectedStore._id}</p>
                  </div>

                  <div className="md:col-span-2 xl:col-span-3">
                    <p className="font-medium text-gray-900 dark:text-white">یادداشت‌ها</p>
                    <p className="mt-1">{selectedStore.notes || 'نامشخص'}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mb-8 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">
                هیچ فروشگاهی انتخاب نشده است. این صفحه را از لیست فروشگاه‌ها و با دکمه Outreach باز کن.
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {serverError && (
                <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                  {serverError}
                </div>
              )}

              <Input
                {...register('website_url', {
                  required: 'آدرس وب‌سایت الزامی است',
                  minLength: {
                    value: 5,
                    message: 'آدرس وب‌سایت باید حداقل ۵ کاراکتر باشد',
                  },
                })}
                type="text"
                label="آدرس وب‌سایت فروشگاه"
                placeholder="https://example-store.com"
                error={errors.website_url?.message}
                dir="ltr"
                autoFocus
              />

              <Input
                {...register('store_name')}
                type="text"
                label="نام فروشگاه"
                placeholder="اختیاری"
                error={errors.store_name?.message}
                dir="rtl"
              />

              <Input
                {...register('manager_name')}
                type="text"
                label="نام مدیر یا مخاطب"
                placeholder="اختیاری"
                error={errors.manager_name?.message}
                dir="rtl"
              />

              <Input
                {...register('tone', {
                  required: 'لحن الزامی است',
                })}
                type="text"
                label="لحن ایمیل"
                placeholder="مستقیم، حرفه‌ای و تجاری"
                error={errors.tone?.message}
                dir="rtl"
              />

              <Input
                {...register('email_goal', {
                  required: 'هدف ایمیل الزامی است',
                })}
                type="text"
                label="هدف ایمیل"
                placeholder="گرفتن یک جلسه کوتاه برای معرفی Starbot"
                error={errors.email_goal?.message}
                dir="rtl"
              />

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  یادداشت‌ها
                </label>
                <textarea
                  {...register('notes')}
                  placeholder="یادداشت‌های اختیاری برای تحلیل..."
                  rows={4}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-gray-400 dark:border-gray-800 dark:bg-gray-950 dark:text-white dark:focus:border-gray-600"
                  dir="rtl"
                />
              </div>

              <label className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                <input
                  type="checkbox"
                  {...register('force_refresh')}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary dark:border-gray-700"
                />
                تولید مجدد و نادیده گرفتن نتیجه کش‌شده
              </label>

              <Button type="submit" isLoading={isSubmitting}>
                اجرای کرو ارتباط با فروشگاه
              </Button>
            </form>

            {result && (
              <div className="mt-8 space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    نتیجه
                  </h2>

                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                      isCached
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                    }`}
                  >
                    {isCached ? 'برگرفته از دیتابیس' : 'تازه تولید شده'}
                  </span>

                  {appFit?.overall_fit && (
                    <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                      تناسب: {translateFit(appFit.overall_fit)}
                      {typeof appFit.fit_score === 'number'
                        ? ` (${appFit.fit_score}/100)`
                        : ''}
                    </span>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-950">
                    <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                      خلاصه فروشگاه
                    </h3>
                    <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                      <p>
                        <span className="font-medium">نام فروشگاه:</span>{' '}
                        {analyzedStore?.name || result.storeName || selectedStore?.name || 'نامشخص'}
                      </p>
                      <p>
                        <span className="font-medium">وب‌سایت:</span>{' '}
                        <span dir="ltr">
                          {analyzedStore?.website_url ||
                            result.websiteUrl ||
                            selectedStore?.domain ||
                            'N/A'}
                        </span>
                      </p>
                      <p>
                        <span className="font-medium">مخاطب:</span>{' '}
                        {result.managerName || selectedStore?.contactName || 'نامشخص'}
                      </p>
                      <p>
                        <span className="font-medium">وضعیت:</span>{' '}
                        {result.status || 'نامشخص'}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-950">
                    <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                      تحلیل کوتاه
                    </h3>
                    <p className="text-sm leading-6 text-gray-700 dark:text-gray-300">
                      {analyzedStore?.summary || 'خلاصه‌ای برنگشته است.'}
                    </p>
                  </div>
                </div>

                {analyzedStore?.observed_signals?.length ? (
                  <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
                    <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                      سیگنال‌های مشاهده‌شده
                    </h3>
                    <ul className="list-disc space-y-2 pr-5 text-sm text-gray-700 dark:text-gray-300">
                      {analyzedStore.observed_signals.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="grid gap-4 md:grid-cols-2">
                  {appFit?.reasons?.length ? (
                    <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
                      <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                        چرا Starbot مناسب است
                      </h3>
                      <ul className="list-disc space-y-2 pr-5 text-sm text-gray-700 dark:text-gray-300">
                        {appFit.reasons.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {appFit?.use_cases?.length ? (
                    <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
                      <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                        کاربردهای پیشنهادی
                      </h3>
                      <ul className="list-disc space-y-2 pr-5 text-sm text-gray-700 dark:text-gray-300">
                        {appFit.use_cases.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {appFit?.pitch_angles?.length ? (
                    <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
                      <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                        بهترین زاویه‌های معرفی
                      </h3>
                      <ul className="list-disc space-y-2 pr-5 text-sm text-gray-700 dark:text-gray-300">
                        {appFit.pitch_angles.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {appFit?.risks?.length ? (
                    <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
                      <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                        ریسک‌ها و ابهام‌ها
                      </h3>
                      <ul className="list-disc space-y-2 pr-5 text-sm text-gray-700 dark:text-gray-300">
                        {appFit.risks.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>

                {appFit?.confidence_notes ? (
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-950">
                    <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                      یادداشت اطمینان
                    </h3>
                    <p className="text-sm leading-6 text-gray-700 dark:text-gray-300">
                      {appFit.confidence_notes}
                    </p>
                  </div>
                ) : null}

                {email ? (
                  <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
                    <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
                      ایمیل پیشنهادی
                    </h3>

                    <div className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
                      <p>
                        <span className="font-medium text-gray-900 dark:text-white">
                          موضوع:
                        </span>{' '}
                        {email.subject || 'نامشخص'}
                      </p>

                      {'preview_line' in email || 'previewLine' in email ? (
                        <p>
                          <span className="font-medium text-gray-900 dark:text-white">
                            پیش‌نمایش:
                          </span>{' '}
                          {(email as any).preview_line ||
                            (email as any).previewLine ||
                            'نامشخص'}
                        </p>
                      ) : null}

                      <div>
                        <p className="mb-2 font-medium text-gray-900 dark:text-white">
                          متن ایمیل:
                        </p>
                        <pre className="whitespace-pre-wrap rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm leading-6 text-gray-800 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
                          {email.body || 'نامشخص'}
                        </pre>
                      </div>
                    </div>
                  </div>
                ) : null}

                {analysis?.sources?.length ? (
                  <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
                    <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                      منابع
                    </h3>
                    <ul className="list-disc space-y-2 pr-5 text-sm text-gray-700 dark:text-gray-300">
                      {analysis.sources.map((item, index) => (
                        <li key={index} className="break-all" dir="ltr">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                    پاسخ خام
                  </h3>
                  <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-200" dir="ltr">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export const getServerSideProps = withAuth();
export default StoreOutreachPage;