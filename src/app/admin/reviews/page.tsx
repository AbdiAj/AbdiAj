import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import { AdminCard, AdminTable } from '@/components/AdminTable';
import { toggleReviewAction, deleteReviewAction } from '@/actions/admin';
import ConfirmSubmit from '@/components/ConfirmSubmit';
import Rating from '@/components/Rating';
import { formatDate, cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminReviewsPage() {
  const { t, locale } = await getI18n();

  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { name: true } },
      course: { select: { title: true } },
    },
  });

  return (
    <AdminCard title={`${t.admin.nav.reviews} (${reviews.length})`}>
      <AdminTable
        headers={[
          t.common.name,
          t.common.course,
          t.common.review,
          t.common.status,
          t.common.date,
          t.common.actions,
        ]}
      >
        {reviews.map((review) => (
          <tr key={review.id} className="transition hover:bg-ink-50/60">
            <td className="px-5 py-3.5 font-medium text-ink-900">{review.user.name}</td>
            <td className="px-5 py-3.5 text-ink-600">{review.course.title}</td>
            <td className="max-w-sm px-5 py-3.5">
              <Rating value={review.rating} />
              {review.title && <p className="mt-1 text-sm font-medium">{review.title}</p>}
              <p className="mt-0.5 line-clamp-2 text-xs text-ink-500">{review.body}</p>
            </td>
            <td className="px-5 py-3.5">
              <span
                className={cn(
                  'badge',
                  review.approved ? 'bg-emerald-50 text-emerald-700' : 'bg-ink-100 text-ink-600',
                )}
              >
                {review.approved ? t.admin.approve : t.admin.unapprove}
              </span>
            </td>
            <td className="px-5 py-3.5 text-xs text-ink-500">
              {formatDate(review.createdAt, locale)}
            </td>
            <td className="px-5 py-3.5">
              <div className="flex items-center justify-end gap-2">
                <form action={toggleReviewAction}>
                  <input type="hidden" name="id" value={review.id} />
                  <button type="submit" className="btn-secondary btn-sm px-2.5 py-1.5 text-xs">
                    {review.approved ? t.admin.unapprove : t.admin.approve}
                  </button>
                </form>
                <form action={deleteReviewAction}>
                  <input type="hidden" name="id" value={review.id} />
                  <ConfirmSubmit message={t.admin.confirmDelete} label={t.common.delete} />
                </form>
              </div>
            </td>
          </tr>
        ))}
      </AdminTable>
    </AdminCard>
  );
}
