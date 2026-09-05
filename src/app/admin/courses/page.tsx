import Link from 'next/link';
import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import { AdminCard, AdminTable } from '@/components/AdminTable';
import { deleteCourseAction } from '@/actions/admin';
import ConfirmSubmit from '@/components/ConfirmSubmit';
import { PlusIcon, EditIcon } from '@/components/Icons';
import { formatPrice, cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminCoursesPage() {
  const { t, locale } = await getI18n();

  const courses = await prisma.course.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      category: { select: { name: true } },
      instructor: { select: { user: { select: { name: true } } } },
      _count: { select: { lessons: true, enrollments: true, quizzes: true } },
    },
  });

  return (
    <AdminCard
      title={t.admin.nav.courses}
      action={
        <Link href="/admin/courses/new" className="btn-primary btn-sm">
          <PlusIcon width={15} height={15} />
          {t.admin.newCourse}
        </Link>
      }
    >
      <AdminTable
        headers={[
          t.common.course,
          t.common.instructor,
          t.common.price,
          t.common.lessons,
          t.common.students,
          t.common.status,
          t.common.actions,
        ]}
      >
        {courses.map((course) => (
          <tr key={course.id} className="transition hover:bg-ink-50/60">
            <td className="px-5 py-3.5">
              <Link
                href={`/admin/courses/${course.id}`}
                className="font-medium text-ink-900 hover:text-brand-700"
              >
                {course.title}
              </Link>
              <p className="text-xs text-ink-400">
                {course.slug} · {course.category.name}
              </p>
            </td>
            <td className="px-5 py-3.5 text-ink-600">{course.instructor.user.name}</td>
            <td className="px-5 py-3.5 text-ink-700">
              {formatPrice(course.price, locale, t.common.free)}
            </td>
            <td className="px-5 py-3.5 tabular-nums text-ink-700">
              {course._count.lessons}
              {course._count.quizzes > 0 && (
                <span className="ms-1.5 text-xs text-ink-400">
                  +{course._count.quizzes} {t.common.quiz}
                </span>
              )}
            </td>
            <td className="px-5 py-3.5 tabular-nums text-ink-700">{course._count.enrollments}</td>
            <td className="px-5 py-3.5">
              <span
                className={cn(
                  'badge',
                  course.published ? 'bg-emerald-50 text-emerald-700' : 'bg-ink-100 text-ink-600',
                )}
              >
                {course.published ? 'Published' : 'Draft'}
              </span>
            </td>
            <td className="px-5 py-3.5">
              <div className="flex items-center justify-end gap-2">
                <Link
                  href={`/admin/courses/${course.id}`}
                  className="rounded-lg p-2 text-ink-500 transition hover:bg-brand-50 hover:text-brand-700"
                  aria-label={`${t.common.edit} ${course.title}`}
                >
                  <EditIcon width={16} height={16} />
                </Link>
                <form action={deleteCourseAction}>
                  <input type="hidden" name="id" value={course.id} />
                  <ConfirmSubmit
                    message={t.admin.confirmDelete}
                    label={`${t.common.delete} ${course.title}`}
                  />
                </form>
              </div>
            </td>
          </tr>
        ))}
      </AdminTable>
    </AdminCard>
  );
}
