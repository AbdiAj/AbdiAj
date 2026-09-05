import Link from 'next/link';
import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import { AdminCard, AdminTable } from '@/components/AdminTable';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminCertificatesPage() {
  const { t, locale } = await getI18n();

  const certificates = await prisma.certificate.findMany({
    orderBy: { issuedAt: 'desc' },
    take: 200,
    include: { user: { select: { email: true } } },
  });

  return (
    <AdminCard title={`${t.admin.nav.certificates} (${certificates.length})`}>
      <AdminTable
        headers={[
          t.certificates.certificateId,
          t.common.name,
          t.common.course,
          t.certificates.instructor,
          t.certificates.issuedOn,
          t.common.actions,
        ]}
      >
        {certificates.map((certificate) => (
          <tr key={certificate.id} className="transition hover:bg-ink-50/60">
            <td className="px-5 py-3.5 font-mono text-xs text-ink-700">
              {certificate.certificateId}
            </td>
            <td className="px-5 py-3.5">
              <p className="font-medium text-ink-900">{certificate.studentName}</p>
              <p className="text-xs text-ink-400">{certificate.user.email}</p>
            </td>
            <td className="px-5 py-3.5 text-ink-600">{certificate.courseTitle}</td>
            <td className="px-5 py-3.5 text-ink-600">{certificate.instructorName}</td>
            <td className="px-5 py-3.5 text-xs text-ink-500">
              {formatDate(certificate.issuedAt, locale)}
            </td>
            <td className="px-5 py-3.5 text-end">
              <Link
                href={`/certificates/${certificate.certificateId}`}
                className="font-semibold text-brand-600 hover:underline"
              >
                {t.certificates.view}
              </Link>
            </td>
          </tr>
        ))}
      </AdminTable>
    </AdminCard>
  );
}
