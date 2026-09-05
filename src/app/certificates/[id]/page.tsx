import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import PrintButton from '@/components/PrintButton';
import { ChevronLeft } from '@/components/Icons';
import { formatDate } from '@/lib/utils';
import { site } from '@/lib/site';

type Params = Promise<{ id: string }>;

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const certificate = await prisma.certificate.findUnique({ where: { certificateId: id } });
  if (!certificate) return { title: 'Certificate not found' };

  return {
    title: `Certificate ${certificate.certificateId}`,
    description: `${certificate.studentName} completed ${certificate.courseTitle} at Baro Academy.`,
    alternates: { canonical: `/certificates/${certificate.certificateId}` },
    openGraph: {
      title: `${certificate.studentName} — ${certificate.courseTitle}`,
      description: `Verified Baro Academy certificate ${certificate.certificateId}.`,
    },
  };
}

/** Public verification page: anyone with the certificate ID can confirm it is genuine. */
export default async function CertificatePage({ params }: { params: Params }) {
  const { id } = await params;
  const { t, locale } = await getI18n();

  const certificate = await prisma.certificate.findUnique({
    where: { certificateId: id },
    include: { course: { select: { slug: true, durationMin: true } } },
  });
  if (!certificate) notFound();

  const verifyUrl = `${site.url.replace(/^https?:\/\//, '')}/certificates/${certificate.certificateId}`;

  return (
    <div className="bg-ink-50/60 py-8 print:bg-white print:py-0">
      <div className="container-page max-w-4xl">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard/certificates"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-brand-700"
          >
            <ChevronLeft width={16} height={16} className="rtl:rotate-180" />
            {t.certificates.title}
          </Link>
          <PrintButton label={t.certificates.downloadPdf} />
        </div>

        {/* Certificate */}
        <article className="mt-6 overflow-hidden rounded-2xl bg-white shadow-lift print:mt-0 print:rounded-none print:shadow-none">
          <div className="relative border-[10px] border-brand-700 p-8 sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(45deg, #1f47e0 0, #1f47e0 1px, transparent 0, transparent 12px)',
              }}
            />

            <div className="relative text-center">
              <div className="flex items-center justify-center gap-2.5">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-lg font-bold text-white">
                  B
                </span>
                <span className="font-display text-xl font-bold text-ink-900">
                  Baro<span className="text-brand-600">Academy</span>
                </span>
              </div>

              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">
                {t.common.certificate}
              </p>
              <p className="mt-4 text-sm text-ink-500">{t.certificates.certifies}</p>

              <h1 className="mt-3 font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
                {certificate.studentName}
              </h1>

              <p className="mx-auto mt-5 max-w-lg text-sm text-ink-500">
                {t.certificates.hasCompleted}
              </p>
              <h2 className="mx-auto mt-2 max-w-2xl font-display text-xl font-bold text-brand-800 sm:text-2xl">
                {certificate.courseTitle}
              </h2>

              <div className="mx-auto mt-10 grid max-w-2xl gap-6 border-t border-ink-100 pt-8 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-400">
                    {t.certificates.issuedOn}
                  </p>
                  <p className="mt-1 font-semibold text-ink-800">
                    {formatDate(certificate.issuedAt, locale)}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-400">
                    {t.certificates.instructor}
                  </p>
                  <p className="mt-1 font-semibold text-ink-800">{certificate.instructorName}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-400">
                    {t.certificates.certificateId}
                  </p>
                  <p className="mt-1 font-mono text-xs font-semibold text-ink-800">
                    {certificate.certificateId}
                  </p>
                </div>
              </div>

              <div className="mx-auto mt-10 flex max-w-2xl flex-col items-center justify-between gap-6 sm:flex-row">
                <div className="text-center">
                  <p className="border-b border-ink-300 pb-1 font-display text-lg italic text-ink-700">
                    {certificate.instructorName}
                  </p>
                  <p className="mt-1.5 text-xs text-ink-400">{t.certificates.instructor}</p>
                </div>
                <div className="text-center">
                  <p className="border-b border-ink-300 pb-1 font-display text-lg italic text-ink-700">
                    Baro Academy
                  </p>
                  <p className="mt-1.5 text-xs text-ink-400">{t.certificates.director}</p>
                </div>
              </div>

              <p className="mt-10 text-[11px] text-ink-400">
                {t.certificates.verify}: {verifyUrl}
              </p>
            </div>
          </div>
        </article>

        <p className="no-print mt-6 text-center text-sm text-ink-500">
          <Link href={`/courses/${certificate.course.slug}`} className="font-medium text-brand-600 hover:underline">
            {t.course.goToCourse}
          </Link>
        </p>
      </div>
    </div>
  );
}
