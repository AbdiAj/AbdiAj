import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import { AdminCard, AdminTable } from '@/components/AdminTable';
import { updatePaymentStatusAction } from '@/actions/admin';
import { formatDate, formatPrice, cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminPaymentsPage() {
  const { t, locale } = await getI18n();

  const [payments, totals] = await Promise.all([
    prisma.payment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: {
        user: { select: { name: true, email: true } },
        course: { select: { title: true } },
      },
    }),
    prisma.payment.groupBy({ by: ['status'], _sum: { amount: true }, _count: true }),
  ]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {totals.map((total) => (
          <div key={total.status} className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card">
            <p className="text-xs uppercase tracking-wide text-ink-400">{total.status}</p>
            <p className="mt-1.5 font-display text-xl font-extrabold">
              {formatPrice(total._sum.amount ?? 0, locale, '$0')}
            </p>
            <p className="text-xs text-ink-500">{total._count} payments</p>
          </div>
        ))}
      </div>

      <AdminCard title={`${t.admin.nav.payments} (${payments.length})`}>
        <AdminTable
          headers={[
            'Reference',
            t.common.name,
            t.common.course,
            t.common.price,
            'Provider',
            t.common.status,
            t.common.actions,
          ]}
        >
          {payments.map((payment) => (
            <tr key={payment.id} className="transition hover:bg-ink-50/60">
              <td className="px-5 py-3.5 font-mono text-xs text-ink-700">{payment.reference}</td>
              <td className="px-5 py-3.5">
                <p className="font-medium text-ink-900">{payment.user.name}</p>
                <p className="text-xs text-ink-400">{formatDate(payment.createdAt, locale)}</p>
              </td>
              <td className="px-5 py-3.5 text-ink-600">
                {payment.course?.title ?? payment.plan ?? '—'}
              </td>
              <td className="px-5 py-3.5 font-medium text-ink-800">
                {formatPrice(payment.amount, locale, t.common.free)}
              </td>
              <td className="px-5 py-3.5 text-xs text-ink-500">{payment.provider}</td>
              <td className="px-5 py-3.5">
                <span
                  className={cn(
                    'badge',
                    payment.status === 'PAID'
                      ? 'bg-emerald-50 text-emerald-700'
                      : payment.status === 'FAILED'
                        ? 'bg-red-50 text-red-700'
                        : payment.status === 'REFUNDED'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-ink-100 text-ink-600',
                  )}
                >
                  {payment.status}
                </span>
              </td>
              <td className="px-5 py-3.5">
                <form action={updatePaymentStatusAction} className="flex items-center justify-end gap-1.5">
                  <input type="hidden" name="id" value={payment.id} />
                  <label htmlFor={`status-${payment.id}`} className="sr-only">
                    {t.common.status}
                  </label>
                  <select
                    id={`status-${payment.id}`}
                    name="status"
                    defaultValue={payment.status}
                    className="rounded-lg border border-ink-200 px-2 py-1.5 text-xs"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="PAID">PAID</option>
                    <option value="FAILED">FAILED</option>
                    <option value="REFUNDED">REFUNDED</option>
                  </select>
                  <button type="submit" className="btn-secondary btn-sm px-2.5 py-1.5 text-xs">
                    {t.common.save}
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </AdminTable>
      </AdminCard>
    </div>
  );
}
