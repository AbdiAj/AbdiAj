import Link from 'next/link';
import { getI18n, format } from '@/i18n';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import EnrolledCourseCard from '@/components/EnrolledCourseCard';
import ProgressBar from '@/components/ProgressBar';
import ActivityFeed, { type ActivityItem } from '@/components/ActivityFeed';
import { BookIcon, AwardIcon, QuizIcon, ClockIcon, CheckIcon, PlayIcon } from '@/components/Icons';
import { formatNumber, formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await requireUser('/login?next=/dashboard');
  const { t, locale } = await getI18n();

  const [enrollments, certificates, attempts, lessonsDone, secondsSpent] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        course: {
          select: {
            slug: true,
            title: true,
            thumbnail: true,
            instructor: { select: { user: { select: { name: true } } } },
            _count: { select: { lessons: true } },
          },
        },
      },
    }),
    prisma.certificate.findMany({ where: { userId: user.id } }),
    prisma.quizAttempt.findMany({ where: { userId: user.id } }),
    prisma.lessonProgress.count({ where: { userId: user.id, completed: true } }),
    prisma.lessonProgress.aggregate({ where: { userId: user.id }, _sum: { secondsSpent: true } }),
  ]);

  const [recentLessons, recentAttempts] = await Promise.all([
    prisma.lessonProgress.findMany({
      where: { userId: user.id, completed: true },
      orderBy: { completedAt: 'desc' },
      take: 6,
      include: { lesson: { select: { title: true, slug: true, course: { select: { slug: true } } } } },
    }),
    prisma.quizAttempt.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 4,
      include: { quiz: { select: { id: true, title: true } } },
    }),
  ]);

  const completedPerCourse = await prisma.lessonProgress.groupBy({
    by: ['lessonId'],
    where: { userId: user.id, completed: true },
  });
  const completedLessonIds = new Set(completedPerCourse.map((row) => row.lessonId));

  const lessonsByCourse = await prisma.lesson.findMany({
    where: { courseId: { in: enrollments.map((enrollment) => enrollment.courseId) } },
    select: { id: true, courseId: true },
  });

  function completedCount(courseId: string) {
    return lessonsByCourse.filter(
      (lesson) => lesson.courseId === courseId && completedLessonIds.has(lesson.id),
    ).length;
  }

  const certificateByCourse = new Map(
    certificates.map((certificate) => [certificate.courseId, certificate.certificateId]),
  );

  const inProgress = enrollments.filter(
    (enrollment) => enrollment.progressPct > 0 && enrollment.progressPct < 100,
  );
  const continueWith = inProgress[0] ?? enrollments[0];
  const hours = Math.round(((secondsSpent._sum.secondsSpent ?? 0) / 3600) * 10) / 10;

  const activity: ActivityItem[] = [
    ...recentLessons.map((row) => ({
      id: `lesson-${row.id}`,
      kind: 'lesson' as const,
      text: format(t.dashboard.activityLesson, { title: row.lesson.title }),
      href: `/learn/${row.lesson.course.slug}/${row.lesson.slug}`,
      at: formatDate(row.completedAt ?? row.updatedAt, locale),
      sortKey: (row.completedAt ?? row.updatedAt).getTime(),
    })),
    ...recentAttempts.map((row) => ({
      id: `quiz-${row.id}`,
      kind: 'quiz' as const,
      text: format(t.dashboard.activityQuiz, { score: row.score, title: row.quiz.title }),
      href: `/quiz/${row.quiz.id}/result/${row.id}`,
      at: formatDate(row.createdAt, locale),
      sortKey: row.createdAt.getTime(),
    })),
    ...certificates.map((row) => ({
      id: `cert-${row.id}`,
      kind: 'certificate' as const,
      text: format(t.dashboard.activityCertificate, { title: row.courseTitle }),
      href: `/certificates/${row.certificateId}`,
      at: formatDate(row.issuedAt, locale),
      sortKey: row.issuedAt.getTime(),
    })),
    ...enrollments.map((row) => ({
      id: `enroll-${row.id}`,
      kind: 'enrolled' as const,
      text: format(t.dashboard.activityEnrolled, { title: row.course.title }),
      href: `/learn/${row.course.slug}`,
      at: formatDate(row.createdAt, locale),
      sortKey: row.createdAt.getTime(),
    })),
  ]
    .sort((a, b) => b.sortKey - a.sortKey)
    .slice(0, 8)
    .map(({ sortKey: _sortKey, ...item }) => item);

  const stats = [
    {
      label: t.dashboard.stats.enrolled,
      value: enrollments.length,
      icon: <BookIcon width={18} height={18} />,
    },
    {
      label: t.dashboard.stats.completed,
      value: enrollments.filter((enrollment) => enrollment.progressPct >= 100).length,
      icon: <CheckIcon width={18} height={18} />,
    },
    { label: t.dashboard.stats.lessons, value: lessonsDone, icon: <PlayIcon width={16} height={16} /> },
    {
      label: t.dashboard.stats.certificates,
      value: certificates.length,
      icon: <AwardIcon width={18} height={18} />,
    },
    {
      label: t.dashboard.stats.quizzes,
      value: attempts.filter((attempt) => attempt.passed).length,
      icon: <QuizIcon width={18} height={18} />,
    },
    { label: t.dashboard.stats.hours, value: hours, icon: <ClockIcon width={18} height={18} /> },
  ];

  return (
    <div className="space-y-8">
      <section>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
                {stat.icon}
              </span>
              <p className="mt-3 font-display text-2xl font-extrabold">
                {formatNumber(stat.value, locale)}
              </p>
              <p className="mt-0.5 text-xs leading-tight text-ink-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {continueWith && (
        <section>
          <h2 className="text-lg font-bold">{t.dashboard.continueLearning}</h2>
          <div className="mt-4 overflow-hidden rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white shadow-lift">
            <p className="text-xs uppercase tracking-wide text-brand-200">{t.common.course}</p>
            <h3 className="mt-1.5 text-xl font-bold">{continueWith.course.title}</h3>
            <p className="mt-1 text-sm text-brand-100">
              {continueWith.course.instructor.user.name}
            </p>
            <div className="mt-5 max-w-md">
              <div className="mb-1.5 flex items-center justify-between text-xs text-brand-100">
                <span>{t.player.courseProgress}</span>
                <span className="tabular-nums font-semibold text-white">
                  {continueWith.progressPct}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-white transition-[width] duration-500"
                  style={{ width: `${continueWith.progressPct}%` }}
                />
              </div>
            </div>
            <Link
              href={`/learn/${continueWith.course.slug}`}
              className="btn mt-6 bg-white px-6 py-3 text-brand-700 hover:bg-brand-50"
            >
              {continueWith.progressPct > 0 ? t.course.continueLearning : t.common.start}
            </Link>
          </div>
        </section>
      )}

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{t.dashboard.myCourses}</h2>
          <Link href="/dashboard/courses" className="text-sm font-semibold text-brand-600 hover:underline">
            {t.common.viewAll}
          </Link>
        </div>

        {enrollments.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center">
            <p className="text-ink-600">{t.dashboard.emptyCourses}</p>
            <Link href="/courses" className="btn-primary mt-5">
              {t.dashboard.emptyCoursesCta}
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {enrollments.slice(0, 3).map((enrollment) => (
              <EnrolledCourseCard
                key={enrollment.id}
                t={t}
                course={{
                  slug: enrollment.course.slug,
                  title: enrollment.course.title,
                  thumbnail: enrollment.course.thumbnail,
                  instructorName: enrollment.course.instructor.user.name,
                  progressPct: enrollment.progressPct,
                  completedLessons: completedCount(enrollment.courseId),
                  totalLessons: enrollment.course._count.lessons,
                  certificateId: certificateByCourse.get(enrollment.courseId) ?? null,
                }}
              />
            ))}
          </div>
        )}
      </section>

      {certificates.length > 0 && (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{t.dashboard.tabs.certificates}</h2>
            <Link
              href="/dashboard/certificates"
              className="text-sm font-semibold text-brand-600 hover:underline"
            >
              {t.common.viewAll}
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {certificates.slice(0, 4).map((certificate) => (
              <Link
                key={certificate.id}
                href={`/certificates/${certificate.certificateId}`}
                className="flex min-w-0 items-center gap-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-card transition hover:border-brand-200 hover:shadow-lift"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-50 text-accent-600">
                  <AwardIcon width={18} height={18} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">
                    {certificate.courseTitle}
                  </span>
                  <span className="block truncate text-xs text-ink-400">
                    {certificate.certificateId}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <ActivityFeed
          items={activity}
          title={t.dashboard.recentActivity}
          empty={t.dashboard.emptyActivity}
        />

        {inProgress.length > 0 && (
          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <h2 className="text-lg font-bold">{t.common.progress}</h2>
            <ul className="mt-4 space-y-4">
              {inProgress.map((enrollment) => (
                <li key={enrollment.id}>
                  <ProgressBar
                    value={enrollment.progressPct}
                    showLabel
                    label={enrollment.course.title}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
