import { DashboardLayout } from '@/components/layouts';
import { Button } from '@/components/ui';
import api from '@/lib/axios';
import { withAuth } from '@/utils';
import { saveAs } from 'file-saver';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { useEffect, useMemo, useState } from 'react';

type StarbotTrendsDoc = {
  _id: string;
  title: string;
  topic: string;
  targetAppName: string;
  targetAppUrl: string;
  targetMarket?: string;
  crewName: string;
  html: string;
  status: 'success' | 'failed';
  generatedAt: string;
  createdAt: string;
  updatedAt: string;
};

function slugify(value: string) {
  return (value || 'starbot-trends-report')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function cleanText(value?: string | null) {
  return (value || '').replace(/\s+/g, ' ').trim();
}

function htmlToDocxParagraphs(html: string): Paragraph[] {
  if (!html?.trim()) return [];

  const parser = new DOMParser();
  const parsed = parser.parseFromString(html, 'text/html');
  const body = parsed.body;
  const paragraphs: Paragraph[] = [];

  const pushTextParagraph = (
    text: string,
    options?: {
      bold?: boolean;
      italics?: boolean;
      size?: number;
      spacing?: { before?: number; after?: number };
    }
  ) => {
    const content = cleanText(text);
    if (!content) return;

    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: content,
            bold: options?.bold,
            italics: options?.italics,
            size: options?.size,
          }),
        ],
        spacing: options?.spacing || { after: 120 },
      })
    );
  };

  const pushRunsParagraph = (
    runs: TextRun[],
    spacing: { before?: number; after?: number } = { after: 120 }
  ) => {
    if (!runs.length) return;

    paragraphs.push(
      new Paragraph({
        children: runs,
        spacing,
      })
    );
  };

  const inlineRunsFromNode = (
    node: ChildNode,
    styles: { bold?: boolean; italics?: boolean } = {}
  ): TextRun[] => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.replace(/\s+/g, ' ') || '';
      if (!text.trim()) return [];

      return [
        new TextRun({
          text,
          bold: styles.bold,
          italics: styles.italics,
        }),
      ];
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return [];

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === 'br') {
      return [new TextRun({ text: '\n' })];
    }

    if (tag === 'strong' || tag === 'b') {
      return Array.from(el.childNodes).flatMap((child) =>
        inlineRunsFromNode(child, { ...styles, bold: true })
      );
    }

    if (tag === 'em' || tag === 'i') {
      return Array.from(el.childNodes).flatMap((child) =>
        inlineRunsFromNode(child, { ...styles, italics: true })
      );
    }

    if (tag === 'a') {
      const text = cleanText(el.textContent);
      const href = cleanText(el.getAttribute('href'));
      const value = href ? `${text || href} (${href})` : text;

      if (!value) return [];

      return [
        new TextRun({
          text: value,
          bold: styles.bold,
          italics: styles.italics,
          underline: {},
        }),
      ];
    }

    return Array.from(el.childNodes).flatMap((child) =>
      inlineRunsFromNode(child, styles)
    );
  };

  const parseTable = (table: HTMLTableElement) => {
    const rows = Array.from(table.querySelectorAll('tr'));

    rows.forEach((row, rowIndex) => {
      const cells = Array.from(row.querySelectorAll('th, td'))
        .map((cell) => cleanText(cell.textContent))
        .filter(Boolean);

      if (!cells.length) return;

      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: cells.join(' | '),
              bold: rowIndex === 0,
            }),
          ],
          spacing: { after: 80 },
        })
      );
    });

    paragraphs.push(new Paragraph({ text: '' }));
  };

  const walk = (element: Element) => {
    const tag = element.tagName.toLowerCase();

    if (tag === 'style' || tag === 'script') return;

    if (tag === 'h1') {
      pushTextParagraph(element.textContent || '', {
        bold: true,
        size: 32,
        spacing: { before: 320, after: 180 },
      });
      return;
    }

    if (tag === 'h2') {
      pushTextParagraph(element.textContent || '', {
        bold: true,
        size: 28,
        spacing: { before: 280, after: 140 },
      });
      return;
    }

    if (tag === 'h3') {
      pushTextParagraph(element.textContent || '', {
        bold: true,
        size: 24,
        spacing: { before: 240, after: 120 },
      });
      return;
    }

    if (tag === 'h4' || tag === 'h5' || tag === 'h6') {
      pushTextParagraph(element.textContent || '', {
        bold: true,
        size: 22,
        spacing: { before: 200, after: 100 },
      });
      return;
    }

    if (tag === 'p') {
      const runs = Array.from(element.childNodes).flatMap((child) =>
        inlineRunsFromNode(child)
      );
      pushRunsParagraph(runs, { after: 120 });
      return;
    }

    if (tag === 'li') {
      const runs = Array.from(element.childNodes).flatMap((child) =>
        inlineRunsFromNode(child)
      );

      pushRunsParagraph([new TextRun({ text: '• ', bold: true }), ...runs], {
        after: 80,
      });
      return;
    }

    if (tag === 'ul' || tag === 'ol') {
      Array.from(element.children).forEach((child) => walk(child));
      return;
    }

    if (tag === 'table') {
      parseTable(element as HTMLTableElement);
      return;
    }

    if (
      ['div', 'section', 'article', 'main', 'header', 'footer', 'aside'].includes(
        tag
      )
    ) {
      Array.from(element.children).forEach((child) => walk(child));
      return;
    }

    const text = cleanText(element.textContent);

    if (text) {
      pushTextParagraph(text, {
        spacing: { after: 100 },
      });
    }
  };

  Array.from(body.children).forEach((child) => walk(child));

  return paragraphs;
}

const StarbotTrendsPage = () => {
  const [serverError, setServerError] = useState('');
  const [html, setHtml] = useState('');
  const [latestDoc, setLatestDoc] = useState<StarbotTrendsDoc | null>(null);
  const [isLoadingLatest, setIsLoadingLatest] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasResult = useMemo(() => html.trim().length > 0, [html]);

  const fetchLatest = async () => {
    try {
      setIsLoadingLatest(true);
      setServerError('');

      const response = await api.get('/starbot-trends/latest');
      const doc = response?.data?.data || null;

      setLatestDoc(doc);
      setHtml(doc?.html || '');
    } catch (error: any) {
      console.log(error);

      setServerError(
        error?.response?.data?.message ||
          error?.response?.data?.detail ||
          error?.response?.data?.error ||
          'خطا در دریافت آخرین گزارش روندهای استاربات.'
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

      const response = await api.post('/starbot-trends/run', {
        title: 'گزارش روندهای بازار استاربات',
        topic:
          'تحلیل روندهای بازار فروش آنلاین ایران برای استاربات با تمرکز بر قیمت‌گذاری رقابتی، همسان‌سازی موجودی، فروش چندکاناله، دیجی‌کالا، ترب، ایمالز، حسابداری فروش و فرصت‌های رشد محصول',
        target_app_name: 'استاربات',
        target_app_url: 'https://starbot.ir/',
        target_market:
          'فروشگاه‌های آنلاین ایرانی، فروشندگان دیجی‌کالا، فروشندگان ترب و ایمالز، تیم‌های عملیات فروش، مدیران فروشگاه اینترنتی و کسب‌وکارهای چندکاناله',
        tone: 'تحلیلی، مستقیم، اجرایی و مناسب مدیران',
        publish_goal:
          'گزارش داخلی مدیریتی برای تصمیم‌گیری محصول، بازاریابی، فروش و رشد',
        include_market_analysis: true,
        include_competitor_analysis: true,
        include_channel_analysis: true,
        include_web_search: true,
        max_competitors: 8,
        max_stores: 8,
        max_channels: 8,
        keywords: [
          'استاربات',
          'starbot',
          'starbot.ir',
          'قیمت گذاری رقابتی',
          'رصد قیمت رقبا',
          'همسان سازی موجودی',
          'مدیریت موجودی فروشگاه آنلاین',
          'فروش چندکاناله',
          'اتوماسیون فروش آنلاین',
          'دیجی کالا',
          'ترب',
          'ایمالز',
          'ثبت سفارش خودکار',
          'اتصال حسابداری فروشگاه آنلاین',
        ],
        competitor_urls: [],
        store_urls: [],
        channel_urls: [
          'https://www.digikala.com/',
          'https://torob.com/',
          'https://emalls.ir/',
        ],
        notes:
          'گزارش باید فارسی، راست‌به‌چپ، اجرایی و بدون تغییر فونت باشد. عددسازی ممنوع است و هر ادعای ضعیف باید به‌عنوان استنباط یا محدودیت شواهد مشخص شود.',
      });

      const doc = response?.data?.data || null;

      setLatestDoc(doc);
      setHtml(doc?.html || '');
    } catch (error: any) {
      console.log(error);

      setServerError(
        error?.response?.data?.message ||
          error?.response?.data?.detail ||
          error?.response?.data?.error ||
          'خطا در اجرای Crew گزارش روندهای استاربات.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const downloadDOCX = async () => {
    if (!html.trim()) return;

    const title = latestDoc?.title || 'گزارش روندهای بازار استاربات';

    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: title,
                  bold: true,
                  size: 34,
                }),
              ],
              spacing: { after: 220 },
            }),

            ...(latestDoc?.topic
              ? [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: `موضوع: ${latestDoc.topic}`,
                        italics: true,
                      }),
                    ],
                    spacing: { after: 120 },
                  }),
                ]
              : []),

            ...(latestDoc?.targetAppName
              ? [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: `محصول هدف: ${latestDoc.targetAppName}`,
                        italics: true,
                      }),
                    ],
                    spacing: { after: 100 },
                  }),
                ]
              : []),

            ...(latestDoc?.targetAppUrl
              ? [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: `آدرس محصول: ${latestDoc.targetAppUrl}`,
                        italics: true,
                      }),
                    ],
                    spacing: { after: 100 },
                  }),
                ]
              : []),

            ...(latestDoc?.crewName
              ? [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: `Crew: ${latestDoc.crewName}`,
                        italics: true,
                      }),
                    ],
                    spacing: { after: 180 },
                  }),
                ]
              : []),

            ...htmlToDocxParagraphs(html),
          ],
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${slugify(title)}.docx`);
  };

  return (
    <DashboardLayout>
      <div className="py-8" dir="rtl">
        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="text-right">
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  گزارش روندهای بازار استاربات
                </h1>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  ابتدا آخرین گزارش ذخیره‌شده نمایش داده می‌شود. سپس می‌توانید گزارش جدید تولید و در MongoDB ذخیره کنید.
                </p>

                {latestDoc?.generatedAt && (
                  <p className="mt-3 text-xs text-gray-400 dark:text-gray-500">
                    آخرین تولید:{' '}
                    {new Date(latestDoc.generatedAt).toLocaleString('fa-IR')}
                  </p>
                )}

                {latestDoc?.targetAppName && (
                  <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                    محصول هدف: {latestDoc.targetAppName}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button type="button" onClick={onRunCrew} isLoading={isSubmitting}>
                  تولید گزارش جدید
                </Button>

                <Button
                  type="button"
                  onClick={downloadDOCX}
                  disabled={!hasResult || isSubmitting || isLoadingLatest}
                >
                  دانلود Word
                </Button>
              </div>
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
                یک بار Crew را اجرا کنید تا آخرین گزارش تولیدشده در MongoDB ذخیره شود.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export const getServerSideProps = withAuth();

export default StarbotTrendsPage;