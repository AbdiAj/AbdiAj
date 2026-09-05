import Link from 'next/link';
import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import CourseForm from '@/components/CourseForm';
import { AdminCard } from '@/components/AdminTable';
import { courseFormStrings, THUMBNAILS } from '@/lib/admin-strings';
import { ChevronLeft } from '@/components/Icons';

export const dynamic = 'force-dynamic';

export default async function NewCoursePage() {
  const { t } = await getI18n();
  const [categories, instructors] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.instructor.findMany({ include: { user: { select: { name: true } } } }),
  ]);

  return (
    <div className="space-y-4">
      <Link
        href="/admin/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-brand-700"
      >
        <ChevronLeft width={16} height={16} className="rtl:rotate-180" />
        {t.admin.nav.courses}
      </Link>

      <AdminCard title={t.admin.newCourse}>
        <div className="p-5 sm:p-6">
          <CourseForm
            categories={categories.map((category) => ({ id: category.id, name: category.name }))}
            instructors={instructors.map((instructor) => ({
              id: instructor.id,
              name: instructor.user.name,
            }))}
            thumbnails={THUMBNAILS}
            strings={courseFormStrings(t)}
          />
        </div>
      </AdminCard>
    </div>
  );
}
