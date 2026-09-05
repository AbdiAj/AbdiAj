import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import QuizBuilder from '@/components/QuizBuilder';
import { AdminCard } from '@/components/AdminTable';
import { ChevronLeft } from '@/components/Icons';

type Params = Promise<{ id: string; quizId: string }>;

export const dynamic = 'force-dynamic';

export default async function QuizEditorPage({ params }: { params: Params }) {
  const { id, quizId } = await params;
  const { t } = await getI18n();

  const course = await prisma.course.findUnique({
    where: { id },
    include: { lessons: { orderBy: { position: 'asc' }, select: { id: true, title: true } } },
  });
  if (!course) notFound();

  const quiz =
    quizId === 'new'
      ? null
      : await prisma.quiz.findUnique({
          where: { id: quizId },
          include: {
            questions: {
              orderBy: { position: 'asc' },
              include: { answers: { orderBy: { position: 'asc' } } },
            },
          },
        });
  if (quizId !== 'new' && !quiz) notFound();

  return (
    <div className="space-y-4">
      <Link
        href={`/admin/courses/${course.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-brand-700"
      >
        <ChevronLeft width={16} height={16} className="rtl:rotate-180" />
        {course.title}
      </Link>

      <AdminCard title={quiz ? t.admin.editQuiz : t.admin.newQuiz}>
        <QuizBuilder
          courseId={course.id}
          quizId={quiz?.id}
          lessons={course.lessons}
          initial={
            quiz
              ? {
                  title: quiz.title,
                  description: quiz.description,
                  passingScore: quiz.passingScore,
                  lessonId: quiz.lessonId,
                  questions: quiz.questions.map((question) => ({
                    prompt: question.prompt,
                    explanation: question.explanation ?? '',
                    correct: Math.max(
                      0,
                      question.answers.findIndex((answer) => answer.isCorrect),
                    ),
                    answers: question.answers.map((answer) => answer.text),
                  })),
                }
              : undefined
          }
          strings={{
            title: t.common.quiz,
            description: t.course.overview,
            passingScore: 'Passing score (%)',
            lesson: t.admin.nav.lessons,
            noLesson: '—',
            question: 'Question',
            explanation: t.quiz.explanation,
            option: t.admin.answerOption,
            correctAnswer: t.admin.correctAnswer,
            addQuestion: t.admin.addQuestion,
            remove: t.admin.removeQuestion,
            save: t.common.save,
          }}
        />
      </AdminCard>
    </div>
  );
}
