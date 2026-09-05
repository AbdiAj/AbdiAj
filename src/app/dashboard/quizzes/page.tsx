import Link from 'next/link';
import { getI18n } from '@/i18n';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatDate, cn } from '@/lib/utils';
import { QuizIcon } from '@/components/Icons';

export const dynamic = 'force-dynamic';

export default async function MyQuizzesPage() {
  const user = await requireUser('/login?next=/dashboard/quizzes');
  const { t, locale } = await getI18n();

  const attempts = await prisma.quizAttempt.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      quiz: {
        select: {
          id: true,
          title: true,
          passingScore: true,
          course: { select: { title: true, slug: true } },
        },
      },
    },
  });

  return (
    <section>
      <h2 className="text-lg font-bold">{t.dashboard.tabs.quizzes}</h2>

      {attempts.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-ink-50 text-ink-400">
            <QuizIcon />
          </span>
          <p className="mt-4 text-ink-600">{t.dashboard.emptyQuizzes}</p>
          <Link href="/dashboard/courses" className="btn-primary mt-5">
            {t.dashboard.continueLearning}
          </Link>
        </div>
      ) : (
        <div className="mt-5 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-ink-50 text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th scope="col" className="px-5 py-3 text-start font-semibold">
                    {t.common.quiz}
                  </th>
                  <th scope="col" className="px-5 py-3 text-start font-semibold">
                    {t.common.course}
                  </th>
                  <th scope="col" className="px-5 py-3 text-start font-semibold">
                    {t.dashboard.score}
                  </th>
                  <th scope="col" className="px-5 py-3 text-start font-semibold">
                    {t.common.status}
                  </th>
                  <th scope="col" className="px-5 py-3 text-start font-semibold">
                    {t.common.date}
                  </th>
                  <th scope="col" className="px-5 py-3 text-end font-semibold">
                    {t.common.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {attempts.map((attempt) => (
                  <tr key={attempt.id} className="transition hover:bg-ink-50/60">
                    <td className="px-5 py-4 font-medium text-ink-900">{attempt.quiz.title}</td>
                    <td className="px-5 py-4 text-ink-600">
                      <Link
                        href={`/courses/${attempt.quiz.course.slug}`}
                        className="hover:text-brand-700"
                      >
                        {attempt.quiz.course.title}
                      </Link>
                    </td>
                    <td className="px-5 py-4 font-semibold tabular-nums">{attempt.score}%</td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          'badge',
                          attempt.passed
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-700',
                        )}
                      >
                        {attempt.passed ? t.dashboard.passed : t.dashboard.failed}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-ink-500">
                      {formatDate(attempt.createdAt, locale)}
                    </td>
                    <td className="px-5 py-4 text-end">
                      <Link
                        href={`/quiz/${attempt.quiz.id}/result/${attempt.id}`}
                        className="font-semibold text-brand-600 hover:underline"
                      >
                        {t.common.review}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
