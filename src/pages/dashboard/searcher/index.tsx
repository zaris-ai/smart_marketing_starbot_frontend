import { DashboardLayout } from '@/components/layouts';
import { Button, Input } from '@/components/ui';
import api from '@/lib/axios';
import { withAuth } from '@/utils';
import { saveAs } from 'file-saver';
import {
  AlignmentType,
  Document,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import ReactMarkdown from 'react-markdown';

type ResearchCrewFormData = {
  topic: string;
  audience: string;
  market: string;
  business_context: string;
  goal: string;
  product_context: string;
};

type ResearchSource = {
  title: string;
  url: string;
  note?: string;
};

type ParsedResearchContent = {
  approved?: boolean;
  title?: string;
  report_markdown?: string;
  sources?: ResearchSource[];
  reviewer_notes?: string;
};

type ResearchViewResult = {
  approved: boolean;
  title: string;
  report_markdown: string;
  sources: ResearchSource[];
  reviewer_notes: string;
  tasks_output: string[];
  raw_result: any;
};

const exampleScenarios = [
  {
    title: 'استراتژی رشد برای SaaS CRM',
    description:
      'تحلیل تبدیل، نگهداشت و پیام بازاریابی برای یک محصول CRM در بازار B2B SaaS.',
    data: {
      topic: 'استراتژی رشد CRM برای استارتاپ‌های SaaS',
      audience: 'مدیر بازاریابی',
      market: 'بازار B2B SaaS آمریکا',
      business_context:
        'ما نرم‌افزار CRM برای شرکت‌های SaaS مرحله اولیه می‌فروشیم.',
      goal: 'افزایش نرخ تبدیل دمو به مشتری پولی و بهبود نگهداشت در آنبوردینگ',
      product_context: 'CRM برای تیم‌های فروش SaaS',
    },
  },
  {
    title: 'تحلیل جایگاه‌یابی رقبا',
    description:
      'بررسی تفاوت جایگاه‌یابی، پیام و فرصت‌های تمایز بین رقبای اصلی SaaS.',
    data: {
      topic: 'تحلیل جایگاه‌یابی Notion در برابر ClickUp',
      audience: 'مدیر بازاریابی محصول',
      market: 'بازار جهانی ابزارهای بهره‌وری SaaS',
      business_context:
        'ما در حال ساخت یک ابزار بهره‌وری و همکاری تیمی هستیم.',
      goal: 'شناسایی شکاف‌های جایگاه‌یابی و فرصت‌های پیام‌پردازی',
      product_context: 'پلتفرم مدیریت تسک و همکاری تیمی',
    },
  },
  {
    title: 'استراتژی رشد سئو',
    description:
      'کشف فرصت‌های جذب ارگانیک، شکاف محتوایی و مسیرهای تولید لید.',
    data: {
      topic: 'استراتژی سئو برای ابزارهای SaaS analytics',
      audience: 'متخصص رشد',
      market: 'بازار SaaS آمریکا',
      business_context:
        'ما داشبوردهای تحلیلی برای تیم‌های محصول ارائه می‌کنیم.',
      goal: 'افزایش ترافیک ارگانیک و جذب لید ورودی',
      product_context: 'SaaS تحلیل محصول',
    },
  },
];

function createRtlParagraph(
  text: string,
  options: {
    bold?: boolean;
    italics?: boolean;
    size?: number;
    spacing?: Paragraph['root'][number];
  } = {}
) {
  return new Paragraph({
    alignment: AlignmentType.RIGHT,
    bidirectional: true,
    spacing: options.spacing as any,
    children: [
      new TextRun({
        text,
        bold: options.bold,
        italics: options.italics,
        size: options.size,
        rightToLeft: true,
      }),
    ],
  });
}

const markdownToDocxParagraphs = (markdown: string) => {
  const lines = markdown.split('\n');
  const paragraphs: Paragraph[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      paragraphs.push(
        new Paragraph({
          text: '',
          alignment: AlignmentType.RIGHT,
          bidirectional: true,
        })
      );
      continue;
    }

    if (trimmed.startsWith('### ')) {
      paragraphs.push(
        createRtlParagraph(trimmed.replace(/^###\s+/, ''), {
          bold: true,
          size: 24,
          spacing: { before: 240, after: 120 } as any,
        })
      );
      continue;
    }

    if (trimmed.startsWith('## ')) {
      paragraphs.push(
        createRtlParagraph(trimmed.replace(/^##\s+/, ''), {
          bold: true,
          size: 28,
          spacing: { before: 280, after: 140 } as any,
        })
      );
      continue;
    }

    if (trimmed.startsWith('# ')) {
      paragraphs.push(
        createRtlParagraph(trimmed.replace(/^#\s+/, ''), {
          bold: true,
          size: 32,
          spacing: { before: 320, after: 180 } as any,
        })
      );
      continue;
    }

    if (trimmed.startsWith('- ')) {
      paragraphs.push(
        createRtlParagraph(`• ${trimmed.replace(/^- /, '')}`, {
          spacing: { after: 80 } as any,
        })
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      paragraphs.push(
        createRtlParagraph(trimmed, {
          spacing: { after: 80 } as any,
        })
      );
      continue;
    }

    paragraphs.push(
      createRtlParagraph(line, {
        spacing: { after: 120 } as any,
      })
    );
  }

  return paragraphs;
};

const safeFilename = (value: string) => {
  const clean = String(value || 'گزارش-تحقیق')
    .trim()
    .replace(/[^\p{L}\p{N}\-_]+/gu, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return clean || 'گزارش-تحقیق';
};

const ResearchPage = () => {
  const [serverError, setServerError] = useState('');
  const [result, setResult] = useState<ResearchViewResult | null>(null);
  const [isExampleModalOpen, setIsExampleModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ResearchCrewFormData>({
    defaultValues: {
      topic: '',
      audience: 'مدیر بازاریابی',
      market: 'بازار ایران یا بازار جهانی',
      business_context: '',
      goal: '',
      product_context: '',
    },
  });

  const handleExampleClick = (example: (typeof exampleScenarios)[number]) => {
    Object.entries(example.data).forEach(([key, value]) => {
      setValue(key as keyof ResearchCrewFormData, value);
    });

    setIsExampleModalOpen(false);
    setResult(null);
    setServerError('');
  };

  const onSubmit = async (data: ResearchCrewFormData) => {
    try {
      setServerError('');
      setResult(null);

      const response = await api.post('/research', {
        topic: data.topic,
        audience: data.audience,
        market: data.market,
        business_context: data.business_context,
        goal: data.goal,
        product_context: data.product_context,
        locale: 'fa',
        direction: 'rtl',
      });

      const apiData = response?.data?.data;
      const rawResult = apiData?.result || {};
      const rawContent = rawResult?.content;
      const tasksOutput = Array.isArray(rawResult?.tasks_output)
        ? rawResult.tasks_output
        : [];

      let parsedContent: ParsedResearchContent = {};

      if (typeof rawContent === 'string' && rawContent.trim()) {
        try {
          parsedContent = JSON.parse(rawContent);
        } catch (error) {
          console.log('Failed to parse result.content as JSON', error);
        }
      } else if (rawContent && typeof rawContent === 'object') {
        parsedContent = rawContent;
      }

      setResult({
        approved: Boolean(parsedContent?.approved),
        title: parsedContent?.title || '',
        report_markdown: parsedContent?.report_markdown || '',
        sources: Array.isArray(parsedContent?.sources)
          ? parsedContent.sources
          : [],
        reviewer_notes: parsedContent?.reviewer_notes || '',
        tasks_output: tasksOutput,
        raw_result: rawResult,
      });
    } catch (error: any) {
      console.log(error);
      setServerError(
        error?.response?.data?.message ||
          error?.response?.data?.detail ||
          error?.response?.data?.error ||
          'اجرای کرو تحقیق با خطا مواجه شد.'
      );
    }
  };

  const downloadPDF = async () => {
    if (typeof window === 'undefined' || !result?.report_markdown) return;

    const element = document.getElementById('research-export-content');
    if (!element) return;

    const html2pdf = (await import('html2pdf.js')).default;

    html2pdf()
      .from(element)
      .set({
        margin: 10,
        filename: `${safeFilename(result.title)}.pdf`,
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      })
      .save();
  };

  const downloadDOCX = async () => {
    if (!result?.report_markdown) return;

    const doc = new Document({
      sections: [
        {
          children: [
            createRtlParagraph(result.title || 'گزارش تحقیق', {
              bold: true,
              size: 34,
              spacing: { after: 220 } as any,
            }),

            ...(result.reviewer_notes
              ? [
                  createRtlParagraph(
                    `یادداشت بازبین: ${result.reviewer_notes}`,
                    {
                      italics: true,
                      spacing: { after: 200 } as any,
                    }
                  ),
                ]
              : []),

            ...markdownToDocxParagraphs(result.report_markdown),

            ...(result.sources.length > 0
              ? [
                  createRtlParagraph('منابع', {
                    bold: true,
                    size: 28,
                    spacing: { before: 280, after: 160 } as any,
                  }),
                  ...result.sources.flatMap((source) => [
                    createRtlParagraph(source.title || source.url, {
                      bold: true,
                      spacing: { after: 60 } as any,
                    }),
                    createRtlParagraph(source.url, {
                      spacing: { after: 60 } as any,
                    }),
                    ...(source.note
                      ? [
                          createRtlParagraph(source.note, {
                            spacing: { after: 140 } as any,
                          }),
                        ]
                      : []),
                  ]),
                ]
              : []),
          ],
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${safeFilename(result.title)}.docx`);
  };

  return (
    <DashboardLayout>
      <div className="mb-4 flex justify-end" dir="rtl">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setIsExampleModalOpen(true)}
        >
          مشاهده نمونه‌ها
        </button>
      </div>

      {isExampleModalOpen && (
        <div className="modal modal-open" dir="rtl">
          <div className="modal-box max-w-3xl text-right">
            <h3 className="mb-2 text-lg font-bold">نمونه سناریوها</h3>

            <p className="mb-6 text-sm text-gray-500">
              یک سناریو را انتخاب کنید تا فرم به‌صورت خودکار پر شود.
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              {exampleScenarios.map((example, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleExampleClick(example)}
                  className="rounded-xl border border-gray-200 p-4 text-right transition hover:border-primary hover:bg-base-200 dark:border-gray-800"
                >
                  <h4 className="mb-1 font-semibold">{example.title}</h4>

                  <p className="text-sm text-gray-500">
                    {example.description}
                  </p>
                </button>
              ))}
            </div>

            <div className="modal-action">
              <button
                className="btn"
                onClick={() => setIsExampleModalOpen(false)}
              >
                بستن
              </button>
            </div>
          </div>

          <div
            className="modal-backdrop"
            onClick={() => setIsExampleModalOpen(false)}
          />
        </div>
      )}

      <div className="py-8 text-right" dir="rtl">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              دستیار تحقیق بازاریابی
            </h1>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              یک موضوع خام را به گزارش تحقیق بازاریابی تخصصی، ساختارمند و قابل استفاده تبدیل کنید.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {serverError && (
              <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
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
              label="موضوع تحقیق"
              placeholder="مثلاً: بهترین استراتژی CRM برای استارتاپ‌های B2B SaaS"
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
              placeholder="مثلاً: مدیر بازاریابی"
              error={errors.audience?.message}
              dir="rtl"
            />

            <Input
              {...register('market', {
                required: 'بازار هدف الزامی است.',
              })}
              type="text"
              label="بازار هدف"
              placeholder="مثلاً: بازار SaaS ایران یا بازار B2B آمریکا"
              error={errors.market?.message}
              dir="rtl"
            />

            <Input
              {...register('business_context')}
              type="text"
              label="زمینه کسب‌وکار"
              placeholder="مثلاً: ما نرم‌افزار CRM برای تیم‌های فروش B2B ارائه می‌کنیم."
              error={errors.business_context?.message}
              dir="rtl"
            />

            <Input
              {...register('goal')}
              type="text"
              label="هدف تحقیق"
              placeholder="مثلاً: افزایش تبدیل دمو به خرید و بهبود نگهداشت کاربران"
              error={errors.goal?.message}
              dir="rtl"
            />

            <Input
              {...register('product_context')}
              type="text"
              label="زمینه محصول یا سرویس"
              placeholder="مثلاً: پلتفرم CRM برای تیم‌های فروش استارتاپ‌های SaaS"
              error={errors.product_context?.message}
              dir="rtl"
            />

            <Button type="submit" isLoading={isSubmitting}>
              اجرای کرو تحقیق
            </Button>
          </form>

          {result?.report_markdown && (
            <div className="mt-8 space-y-6">
              <div className="flex flex-wrap gap-3">
                <Button type="button" onClick={downloadPDF}>
                  دانلود PDF
                </Button>
                <Button type="button" onClick={downloadDOCX}>
                  دانلود Word
                </Button>
              </div>

              <div className="space-y-5 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-950">
                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    وضعیت بازبینی:
                  </span>{' '}
                  <span
                    className={
                      result.approved
                        ? 'font-medium text-green-600 dark:text-green-400'
                        : 'font-medium text-red-600 dark:text-red-400'
                    }
                  >
                    {result.approved ? 'تأیید شده' : 'تأیید نشده'}
                  </span>
                </div>

                {!!result.title && (
                  <div>
                    <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                      {result.title}
                    </h2>
                  </div>
                )}

                {!!result.reviewer_notes && (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      <span className="font-medium">یادداشت بازبین:</span>{' '}
                      {result.reviewer_notes}
                    </p>
                  </div>
                )}

                <div
                  id="research-export-content"
                  className="space-y-6 text-right"
                  dir="rtl"
                >
                  {!!result.title && (
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        {result.title}
                      </h1>
                    </div>
                  )}

                  <div className="prose prose-sm max-w-none text-right dark:prose-invert prose-headings:text-right prose-headings:font-semibold prose-a:text-blue-600 dark:prose-a:text-blue-400 md:prose-base">
                    <ReactMarkdown>{result.report_markdown}</ReactMarkdown>
                  </div>

                  {result.sources.length > 0 && (
                    <div>
                      <h3 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">
                        منابع
                      </h3>

                      <div className="space-y-3">
                        {result.sources.map((source, index) => (
                          <div
                            key={`${source.url}-${index}`}
                            className="rounded-lg border border-gray-200 p-3 dark:border-gray-800"
                          >
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noreferrer"
                              className="break-all text-sm font-medium text-blue-600 dark:text-blue-400"
                            >
                              {source.title || source.url}
                            </a>

                            {!!source.note && (
                              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                {source.note}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {result.tasks_output.length > 0 && (
                <div>
                  <h3 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">
                    خروجی تسک‌ها
                  </h3>

                  <div className="space-y-4">
                    {result.tasks_output.map((taskOutput, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-950"
                      >
                        <div className="mb-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                          تسک {index + 1}
                        </div>

                        <pre className="overflow-x-auto whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200">
                          {taskOutput}
                        </pre>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">
                  نتیجه خام
                </h3>

                <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-200">
                  {JSON.stringify(result.raw_result, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export const getServerSideProps = withAuth();

export default ResearchPage;