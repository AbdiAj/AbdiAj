import Link from 'next/link';
import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import { AdminCard, AdminTable } from '@/components/AdminTable';
import Avatar from '@/components/Avatar';
import { averageRating } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminInstructorsPage() {
  const { t } = await getI18n();

  const instructors = await prisma.instructor.findMany({
    orderBy: { createdAt: 'asc' },
    include: {
      user: { select: { name: true, email: true, avatarUrl: true } },
      courses: {
        select: {
          id: true,
          reviews: { select: { rating: true } },
          _count: { select: { enrollments: true } },
        },
      },
    },
  });

  return (
    <AdminCard title={`${t.admin.nav.instructors} (${instructors.length})`}>
      <AdminTable
        headers={[
          t.common.name,
          t.common.courses,
          t.common.students,
          t.common.rating,
          t.common.actions,
        ]}
      >
        {instructors.map((instructor) => {
          const ratings = instructor.courses.flatMap((course) =>
            course.reviews.map((review) => review.rating),
          );
          const students = instructor.courses.reduce(
            (sum, course) => sum + course._count.enrollments,
            0,
          );
          return (
            <tr key={instructor.id} className="transition hover:bg-ink-50/60">
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <Avatar name={instructor.user.name} src={instructor.user.avatarUrl} size={34} />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink-900">{instructor.user.name}</p>
                    <p className="truncate text-xs text-ink-400">{instructor.headline}</p>
                  </div>
                </div>
              </td>
              <td className="px-5 py-3.5 tabular-nums text-ink-700">{instructor.courses.length}</td>
              <td className="px-5 py-3.5 tabular-nums text-ink-700">{students}</td>
              <td className="px-5 py-3.5 tabular-nums text-ink-700">
                {averageRating(ratings).toFixed(1)}
              </td>
              <td className="px-5 py-3.5 text-end">
                <Link
                  href={`/instructors/${instructor.slug}`}
                  className="font-semibold text-brand-600 hover:underline"
                >
                  {t.common.review}
                </Link>
              </td>
            </tr>
          );
        })}
      </AdminTable>
    </AdminCard>
  );
}
