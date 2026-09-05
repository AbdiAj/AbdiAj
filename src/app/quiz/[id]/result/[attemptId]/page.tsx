import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getI18n, format } from '@/i18n';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { CheckIcon, CloseIcon, AwardIcon, ChevronLeft } from '@/components/Icons';
import { cn } from '@/lib/utils';

type Params = Promise<{ id: string; attemptId: string }>;

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Quiz result', robots: { index: false, follow: false } };

export default async function QuizResultPage({ params }: { params: Params }) {
  const { id, attemptId } = await params;
  const { t } = await getI18n();
  const user = await requireUser();

  const attempt = await prisma.quizAttempt.findUnique({
    where: { id: attemptId },
    include: {
      quiz: {
        include: {
          questions: {
            orderBy: { position: 'asc' },
            include: { answers: { orderBy: { position: 'asc' } } },
          },
          course: { select: { slug: true, title: true } },
          lesson: { select: { slug: true } },
        },
      },
    },
  });

  if (!attempt || attempt.userId !== user.id || attempt.quizId !== id) notFound();

  const chosen = (attempt.answers ?? {}) as Record<string, string>;
  const correctCount = attempt.quiz.questions.filter((question) => {
    const answer = question.answers.find((item) => item.id === chosen[question.id]);
    return answer?.isCorrect;
  }).length;

  return (
    <div className="bg-ink-50/50">
      <div className="container-page max-w-3xl py-8 sm:py-12">
        <Link
          href={
            attempt.quiz.lesson
              ? `/learn/${attempt.quiz.course.slug}/${attempt.quiz.lesson.slug}`
              : `/learn/${attempt.quiz.course.slug}`
          }
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-brand-700"
        >
          <ChevronLeft width={16} height={16} className="rtl:rotate-180" />
          {t.quiz.backToLesson}
        </Link>

        {/* Score */}
        <div
          className={cn(
            'mt-4 overflow-hidden rounded-2xl border p-8 text-center shadow-card',
            attempt.passed ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50',
          )}
        >
          <span
            className={cn(
              'mx-auto grid h-16 w-16 place-items-center rounded-full text-white',
              attempt.passed ? 'bg-emerald-500' : 'bg-amber-500',
            )}
          >
            {attempt.passed ? <AwardIcon width={28} height={28} /> : <CloseIcon width={28} height={28} />}
          </span>

          <h1
            className={cn(
              'mt-5 font-display text-2xl font-extrabold sm:text-3xl',
              attempt.passed ? 'text-emerald-900' : 'text-amber-900',
            )}
          >
            {attempt.passed ? t.quiz.passedTitle : t.quiz.failedTitle}
          </h1>
          <p className={cn('mt-2 text-sm', attempt.passed ? 'text-emerald-800' : 'text-amber-800')}>
            {attempt.passed ? t.quiz.passedBody : t.quiz.failedBody}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-8">
            <div>
              <p className="font-display text-4xl font-extrabold text-ink-900">{attempt.score}%</p>
              <p className="mt-1 text-xs uppercase tracking-wide text-ink-500">{t.quiz.yourScore}</p>
            </div>
            <div>
              <p className="font-display text-4xl font-extrabold text-ink-900">
                {correctCount}/{attempt.quiz.questions.length}
              </p>
              <p className="mt-1 text-xs uppercase tracking-wide text-ink-500">{t.quiz.correct}</p>
            </div>
          </div>

          <p className="mt-4 text-xs text-ink-500">
            {format(t.quiz.passingScore, { score: attempt.quiz.passingScore })}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={`/quiz/${attempt.quizId}`} className="btn-primary">
              {t.quiz.retake}
            </Link>
            <Link href={`/learn/${attempt.quiz.course.slug}`} className="btn-secondary">
              {t.course.continueLearning}
            </Link>
          </div>
        </div>

        {/* Per-question feedback */}
        <section className="mt-8 space-y-4">
          <h2 className="text-lg font-bold">{t.common.review}</h2>

          {attempt.quiz.questions.map((question, index) => {
            const selectedId = chosen[question.id];
            const selected = question.answers.find((item) => item.id === selectedId);
            const correct = question.answers.find((item) => item.isCorrect);
            const isCorrect = Boolean(selected?.isCorrect);

            return (
              <article
                key={question.id}
                className={cn(
                  'rounded-2xl border bg-white p-5 shadow-card',
                  isCorrect ? 'border-emerald-200' : 'border-red-200',
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      'grid h-7 w-7 shrink-0 place-items-center rounded-full text-white',
                      isCorrect ? 'bg-emerald-500' : 'bg-red-500',
                    )}
                  >
                    {isCorrect ? <CheckIcon width={14} height={14} /> : <CloseIcon width={14} height={14} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                      {index + 1} / {attempt.quiz.questions.length} ·{' '}
                      <span className={isCorrect ? 'text-emerald-600' : 'text-red-600'}>
                        {isCorrect ? t.quiz.correct : t.quiz.incorrect}
                      </span>
                    </p>
                    <p className="mt-1.5 font-semibold text-ink-900">{question.prompt}</p>

                    <ul className="mt-3 space-y-2">
                      {question.answers.map((answer) => {
                        const chosenThis = answer.id === selectedId;
                        return (
                          <li
                            key={answer.id}
                            className={cn(
                              'flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm',
                              answer.isCorrect
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                : chosenThis
                                  ? 'border-red-300 bg-red-50 text-red-900'
                                  : 'border-ink-100 text-ink-600',
                            )}
                          >
                            <span className="mt-0.5 shrink-0">
                              {answer.isCorrect ? (
                                <CheckIcon width={15} height={15} />
                              ) : chosenThis ? (
                                <CloseIcon width={15} height={15} />
                              ) : (
                                <span className="block h-3.5 w-3.5 rounded-full border border-ink-300" />
                              )}
                            </span>
                            <span className="flex-1">{answer.text}</span>
                            {chosenThis && (
                              <span className="shrink-0 text-xs font-semibold opacity-70">
                                {t.quiz.yourAnswer}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>

                    {question.explanation && (
                      <p className="mt-3 rounded-xl bg-brand-50 px-3.5 py-2.5 text-sm text-brand-900">
                        <span className="font-semibold">{t.quiz.explanation}: </span>
                        {question.explanation}
                      </p>
                    )}

                    {!isCorrect && correct && (
                      <p className="mt-2 text-xs text-ink-500">
                        {t.quiz.correctAnswer}: <span className="font-medium">{correct.text}</span>
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
