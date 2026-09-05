import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getI18n, format } from '@/i18n';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import QuizForm from '@/components/QuizForm';
import { QuizIcon, ChevronLeft } from '@/components/Icons';
import { formatDate, cn } from '@/lib/utils';

type Params = Promise<{ id: string }>;

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Quiz', robots: { index: false, follow: false } };

export default async function QuizPage({ params }: { params: Params }) {
  const { id } = await params;
  const { t, locale } = await getI18n();
  const user = await requireUser(`/login?next=${encodeURIComponent(`/quiz/${id}`)}`);

  const quiz = await prisma.quiz.findUnique({
    where: { id },
    include: {
      questions: { orderBy: { position: 'asc' }, include: { answers: { orderBy: { position: 'asc' } } } },
      course: { select: { slug: true, title: true } },
      lesson: { select: { slug: true, title: true } },
    },
  });
  if (!quiz) notFound();

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: user.id, courseId: quiz.courseId } },
  });
  if (!enrollment) redirect(`/courses/${quiz.course.slug}`);

  const attempts = await prisma.quizAttempt.findMany({
    where: { userId: user.id, quizId: quiz.id },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  return (
    <div className="bg-ink-50/50">
      <div className="container-page max-w-3xl py-8 sm:py-12">
        <Link
          href={
            quiz.lesson
              ? `/learn/${quiz.course.slug}/${quiz.lesson.slug}`
              : `/learn/${quiz.course.slug}`
          }
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-brand-700"
        >
          <ChevronLeft width={16} height={16} className="rtl:rotate-180" />
          {t.quiz.backToLesson}
        </Link>

        <header className="mt-4 rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-50 text-accent-600">
            <QuizIcon />
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">{quiz.title}</h1>
          <p className="mt-2 text-ink-600">{quiz.description}</p>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-500">
            <span>{format(t.quiz.passingScore, { score: quiz.passingScore })}</span>
            <span>
              {quiz.questions.length} {t.quiz.questions}
            </span>
            <span>{quiz.course.title}</span>
          </p>
        </header>

        {attempts.length > 0 && (
          <section className="mt-6 rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
            <h2 className="text-sm font-bold text-ink-800">{t.quiz.previousAttempts}</h2>
            <ul className="mt-3 space-y-2">
              {attempts.map((attempt) => (
                <li key={attempt.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-ink-500">{formatDate(attempt.createdAt, locale)}</span>
                  <span className="flex items-center gap-3">
                    <span className="font-semibold tabular-nums">{attempt.score}%</span>
                    <span
                      className={cn(
                        'badge',
                        attempt.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700',
                      )}
                    >
                      {attempt.passed ? t.dashboard.passed : t.dashboard.failed}
                    </span>
                    <Link
                      href={`/quiz/${quiz.id}/result/${attempt.id}`}
                      className="font-medium text-brand-600 hover:underline"
                    >
                      {t.common.review}
                    </Link>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-6">
          <QuizForm
            quizId={quiz.id}
            questions={quiz.questions.map((question) => ({
              id: question.id,
              prompt: question.prompt,
              answers: question.answers.map((answer) => ({ id: answer.id, text: answer.text })),
            }))}
            strings={{
              submit: t.quiz.submitQuiz,
              submitting: t.common.loading,
              previous: t.common.previous,
              next: t.common.next,
              questionOf: t.quiz.questionOf,
              answered: t.quiz.answered,
              reviewAnswers: t.quiz.reviewAnswers,
              unanswered: t.quiz.unanswered,
              goToQuestion: t.quiz.goToQuestion,
              finish: t.quiz.finish,
            }}
          />
        </div>
      </div>
    </div>
  );
}
