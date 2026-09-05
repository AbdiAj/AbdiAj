import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import { AdminCard, AdminTable } from '@/components/AdminTable';
import { deleteEnrollmentAction } from '@/actions/admin';
import ConfirmSubmit from '@/components/ConfirmSubmit';
import ProgressBar from '@/components/ProgressBar';
import { formatDate, cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminEnrollmentsPage() {
  const { t, locale } = await getI18n();

  const enrollments = await prisma.enrollment.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      user: { select: { name: true, email: true } },
      course: { select: { title: true } },
    },
  });

  return (
    <AdminCard title={`${t.admin.nav.enrollments} (${enrollments.length})`}>
      <AdminTable
        headers={[
          t.common.name,
          t.common.course,
          t.common.progress,
          t.common.status,
          t.common.date,
          t.common.actions,
        ]}
      >
        {enrollments.map((enrollment) => (
          <tr key={enrollment.id} className="transition hover:bg-ink-50/60">
            <td className="px-5 py-3.5">
              <p className="font-medium text-ink-900">{enrollment.user.name}</p>
              <p className="text-xs text-ink-400">{enrollment.user.email}</p>
            </td>
            <td className="px-5 py-3.5 text-ink-600">{enrollment.course.title}</td>
            <td className="w-40 px-5 py-3.5">
              <ProgressBar value={enrollment.progressPct} />
              <p className="mt-1 text-xs tabular-nums text-ink-500">{enrollment.progressPct}%</p>
            </td>
            <td className="px-5 py-3.5">
              <span
                className={cn(
                  'badge',
                  enrollment.status === 'COMPLETED'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-brand-50 text-brand-700',
                )}
              >
                {enrollment.status}
              </span>
            </td>
            <td className="px-5 py-3.5 text-xs text-ink-500">
              {formatDate(enrollment.createdAt, locale)}
            </td>
            <td className="px-5 py-3.5 text-end">
              <form action={deleteEnrollmentAction} className="inline-flex">
                <input type="hidden" name="id" value={enrollment.id} />
                <ConfirmSubmit message={t.admin.confirmDelete} label={t.common.delete} />
              </form>
            </td>
          </tr>
        ))}
      </AdminTable>
    </AdminCard>
  );
}
