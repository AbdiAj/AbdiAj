import Link from 'next/link';
import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import { AdminCard, AdminTable } from '@/components/AdminTable';
import { formatPrice, formatDate, formatNumber, cn } from '@/lib/utils';
import {
  UsersIcon,
  BookIcon,
  AwardIcon,
  CreditCardIcon,
  StarOutline,
  UserIcon,
  ChartIcon,
  QuizIcon,
} from '@/components/Icons';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const { t, locale } = await getI18n();

  const [
    students,
    instructors,
    courses,
    enrollments,
    certificates,
    reviews,
    revenue,
    avgProgress,
    recentEnrollments,
    recentPayments,
    topCourses,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'STUDENT' } }),
    prisma.instructor.count(),
    prisma.course.count(),
    prisma.enrollment.count(),
    prisma.certificate.count(),
    prisma.review.count(),
    prisma.payment.aggregate({ where: { status: 'PAID' }, _sum: { amount: true } }),
    prisma.enrollment.aggregate({ _avg: { progressPct: true } }),
    prisma.enrollment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: {
        user: { select: { name: true, email: true } },
        course: { select: { title: true, slug: true } },
      },
    }),
    prisma.payment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: { user: { select: { name: true } }, course: { select: { title: true } } },
    }),
    prisma.course.findMany({
      orderBy: { enrollments: { _count: 'desc' } },
      take: 5,
      select: {
        id: true,
        title: true,
        slug: true,
        price: true,
        _count: { select: { enrollments: true } },
      },
    }),
  ]);

  const stats = [
    { label: t.admin.stats.students, value: formatNumber(students, locale), icon: <UsersIcon width={18} height={18} /> },
    { label: t.admin.stats.courses, value: formatNumber(courses, locale), icon: <BookIcon width={18} height={18} /> },
    { label: t.admin.stats.enrollments, value: formatNumber(enrollments, locale), icon: <QuizIcon width={18} height={18} /> },
    {
      label: t.admin.stats.revenue,
      value: formatPrice(revenue._sum.amount ?? 0, locale, '$0'),
      icon: <CreditCardIcon width={18} height={18} />,
    },
    { label: t.admin.stats.certificates, value: formatNumber(certificates, locale), icon: <AwardIcon width={18} height={18} /> },
    { label: t.admin.stats.reviews, value: formatNumber(reviews, locale), icon: <StarOutline width={18} height={18} /> },
    { label: t.admin.stats.instructors, value: formatNumber(instructors, locale), icon: <UserIcon width={18} height={18} /> },
    {
      label: t.admin.stats.completion,
      value: `${Math.round(avgProgress._avg.progressPct ?? 0)}%`,
      icon: <ChartIcon width={18} height={18} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink-900 text-white">
              {stat.icon}
            </span>
            <p className="mt-3 font-display text-2xl font-extrabold">{stat.value}</p>
            <p className="mt-0.5 text-xs text-ink-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <AdminCard title={t.admin.topCourses}>
        <AdminTable headers={[t.common.course, t.common.price, t.admin.stats.enrollments, '']}>
          {topCourses.map((course) => (
            <tr key={course.id} className="transition hover:bg-ink-50/60">
              <td className="px-5 py-3.5 font-medium text-ink-900">{course.title}</td>
              <td className="px-5 py-3.5 text-ink-600">
                {formatPrice(course.price, locale, t.common.free)}
              </td>
              <td className="px-5 py-3.5 tabular-nums text-ink-700">{course._count.enrollments}</td>
              <td className="px-5 py-3.5 text-end">
                <Link
                  href={`/admin/courses/${course.id}`}
                  className="font-semibold text-brand-600 hover:underline"
                >
                  {t.common.edit}
                </Link>
              </td>
            </tr>
          ))}
        </AdminTable>
      </AdminCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <AdminCard title={t.admin.recentEnrollments}>
          <AdminTable headers={[t.common.name, t.common.course, t.common.progress, t.common.date]}>
            {recentEnrollments.map((enrollment) => (
              <tr key={enrollment.id} className="transition hover:bg-ink-50/60">
                <td className="px-5 py-3.5">
                  <p className="font-medium text-ink-900">{enrollment.user.name}</p>
                  <p className="text-xs text-ink-400">{enrollment.user.email}</p>
                </td>
                <td className="px-5 py-3.5 text-ink-600">{enrollment.course.title}</td>
                <td className="px-5 py-3.5 tabular-nums text-ink-700">{enrollment.progressPct}%</td>
                <td className="px-5 py-3.5 text-end text-xs text-ink-500">
                  {formatDate(enrollment.createdAt, locale)}
                </td>
              </tr>
            ))}
          </AdminTable>
        </AdminCard>

        <AdminCard title={t.admin.recentPayments}>
          <AdminTable headers={[t.common.name, t.common.course, t.common.price, t.common.status]}>
            {recentPayments.map((payment) => (
              <tr key={payment.id} className="transition hover:bg-ink-50/60">
                <td className="px-5 py-3.5 font-medium text-ink-900">{payment.user.name}</td>
                <td className="px-5 py-3.5 text-ink-600">
                  {payment.course?.title ?? payment.plan ?? '—'}
                </td>
                <td className="px-5 py-3.5 text-ink-700">
                  {formatPrice(payment.amount, locale, t.common.free)}
                </td>
                <td className="px-5 py-3.5 text-end">
                  <span
                    className={cn(
                      'badge',
                      payment.status === 'PAID'
                        ? 'bg-emerald-50 text-emerald-700'
                        : payment.status === 'FAILED'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-ink-100 text-ink-600',
                    )}
                  >
                    {payment.status}
                  </span>
                </td>
              </tr>
            ))}
          </AdminTable>
        </AdminCard>
      </div>
    </div>
  );
}
