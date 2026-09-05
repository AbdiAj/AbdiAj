import Link from 'next/link';
import { getI18n } from '@/i18n';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import EnrolledCourseCard from '@/components/EnrolledCourseCard';

export const dynamic = 'force-dynamic';

export default async function MyCoursesPage() {
  const user = await requireUser('/login?next=/dashboard/courses');
  const { t } = await getI18n();

  const [enrollments, certificates, completed] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId: user.id },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      include: {
        course: {
          select: {
            slug: true,
            title: true,
            thumbnail: true,
            instructor: { select: { user: { select: { name: true } } } },
            lessons: { select: { id: true } },
          },
        },
      },
    }),
    prisma.certificate.findMany({ where: { userId: user.id } }),
    prisma.lessonProgress.findMany({
      where: { userId: user.id, completed: true },
      select: { lessonId: true },
    }),
  ]);

  const done = new Set(completed.map((row) => row.lessonId));
  const certificateByCourse = new Map(
    certificates.map((certificate) => [certificate.courseId, certificate.certificateId]),
  );

  return (
    <section>
      <h2 className="text-lg font-bold">{t.dashboard.myCourses}</h2>

      {enrollments.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center">
          <p className="text-ink-600">{t.dashboard.emptyCourses}</p>
          <Link href="/courses" className="btn-primary mt-5">
            {t.dashboard.emptyCoursesCta}
          </Link>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {enrollments.map((enrollment) => (
            <EnrolledCourseCard
              key={enrollment.id}
              t={t}
              course={{
                slug: enrollment.course.slug,
                title: enrollment.course.title,
                thumbnail: enrollment.course.thumbnail,
                instructorName: enrollment.course.instructor.user.name,
                progressPct: enrollment.progressPct,
                completedLessons: enrollment.course.lessons.filter((lesson) => done.has(lesson.id))
                  .length,
                totalLessons: enrollment.course.lessons.length,
                certificateId: certificateByCourse.get(enrollment.courseId) ?? null,
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
