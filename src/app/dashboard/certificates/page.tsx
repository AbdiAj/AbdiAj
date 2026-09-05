import Link from 'next/link';
import { getI18n } from '@/i18n';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatDate } from '@/lib/utils';
import { AwardIcon, ChevronRight } from '@/components/Icons';

export const dynamic = 'force-dynamic';

export default async function MyCertificatesPage() {
  const user = await requireUser('/login?next=/dashboard/certificates');
  const { t, locale } = await getI18n();

  const certificates = await prisma.certificate.findMany({
    where: { userId: user.id },
    orderBy: { issuedAt: 'desc' },
    include: { course: { select: { slug: true, thumbnail: true } } },
  });

  return (
    <section>
      <h2 className="text-lg font-bold">{t.certificates.title}</h2>
      <p className="mt-1 text-sm text-ink-500">{t.certificates.subtitle}</p>

      {certificates.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-ink-50 text-ink-400">
            <AwardIcon />
          </span>
          <p className="mt-4 text-ink-600">{t.dashboard.emptyCerts}</p>
          <Link href="/dashboard/courses" className="btn-primary mt-5">
            {t.dashboard.continueLearning}
          </Link>
        </div>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {certificates.map((certificate) => (
            <li key={certificate.id}>
              <Link
                href={`/certificates/${certificate.certificateId}`}
                className="flex h-full flex-col rounded-2xl border border-ink-100 bg-white p-5 shadow-card transition hover:border-brand-200 hover:shadow-lift"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-50 text-accent-600">
                  <AwardIcon />
                </span>
                <h3 className="mt-4 line-clamp-2 font-bold text-ink-900">
                  {certificate.courseTitle}
                </h3>
                <dl className="mt-3 space-y-1 text-xs text-ink-500">
                  <div className="flex gap-1.5">
                    <dt>{t.certificates.instructor}:</dt>
                    <dd className="font-medium text-ink-700">{certificate.instructorName}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt>{t.certificates.issuedOn}:</dt>
                    <dd className="font-medium text-ink-700">
                      {formatDate(certificate.issuedAt, locale)}
                    </dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt>{t.certificates.certificateId}:</dt>
                    <dd className="font-mono font-medium text-ink-700">
                      {certificate.certificateId}
                    </dd>
                  </div>
                </dl>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                  {t.certificates.view}
                  <ChevronRight width={15} height={15} className="rtl:rotate-180" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
