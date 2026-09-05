import Link from 'next/link';
import { getI18n } from '@/i18n';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { courseCardSelect } from '@/lib/queries';
import CourseCard from '@/components/CourseCard';
import { BookmarkIcon } from '@/components/Icons';

export const dynamic = 'force-dynamic';

export default async function SavedCoursesPage() {
  const user = await requireUser('/login?next=/dashboard/saved');
  const { t, locale } = await getI18n();

  const saved = await prisma.savedCourse.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: { course: { select: courseCardSelect } },
  });

  return (
    <section>
      <h2 className="text-lg font-bold">{t.dashboard.tabs.saved}</h2>

      {saved.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-ink-50 text-ink-400">
            <BookmarkIcon />
          </span>
          <p className="mt-4 text-ink-600">{t.dashboard.emptySaved}</p>
          <Link href="/courses" className="btn-primary mt-5">
            {t.dashboard.emptyCoursesCta}
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          {saved.map((item) => (
            <CourseCard key={item.id} course={item.course} t={t} locale={locale} />
          ))}
        </div>
      )}
    </section>
  );
}
