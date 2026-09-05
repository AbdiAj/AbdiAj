'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { recalculateProgress } from '@/lib/queries';
import { getDictionary, getLocale } from '@/i18n';

export type LearningState = { ok: boolean; error?: string; message?: string };

async function requireEnrollment(userId: string, lessonId: string) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { course: { select: { id: true, slug: true } } },
  });
  if (!lesson) return null;

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: lesson.course.id } },
  });
  if (!enrollment) return null;

  return { lesson, enrollment };
}

/** Marks a lesson complete or incomplete and refreshes the cached course progress. */
export async function toggleLessonCompleteAction(formData: FormData): Promise<void> {
  const session = await getSession();
  const lessonId = String(formData.get('lessonId') ?? '');
  const courseSlug = String(formData.get('courseSlug') ?? '');
  const lessonSlug = String(formData.get('lessonSlug') ?? '');
  const goNext = formData.get('goNext') === '1';

  if (!session) redirect(`/login?next=${encodeURIComponent(`/learn/${courseSlug}/${lessonSlug}`)}`);

  const context = await requireEnrollment(session.userId, lessonId);
  if (!context) redirect(`/courses/${courseSlug}`);

  const existing = await prisma.lessonProgress.findUnique({
    where: { userId_lessonId: { userId: session.userId, lessonId } },
  });

  const nextCompleted = !existing?.completed;

  await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId: session.userId, lessonId } },
    create: {
      userId: session.userId,
      lessonId,
      completed: nextCompleted,
      completedAt: nextCompleted ? new Date() : null,
    },
    update: {
      completed: nextCompleted,
      completedAt: nextCompleted ? new Date() : null,
    },
  });

  await prisma.enrollment.update({
    where: { userId_courseId: { userId: session.userId, courseId: context.lesson.course.id } },
    data: { lastViewedLessonId: lessonId },
  });

  await recalculateProgress(session.userId, context.lesson.course.id);

  revalidatePath(`/learn/${courseSlug}`, 'layout');
  revalidatePath('/dashboard');
  revalidatePath(`/courses/${courseSlug}`);

  if (goNext && nextCompleted) {
    const next = await prisma.lesson.findFirst({
      where: { courseId: context.lesson.course.id, position: { gt: context.lesson.position } },
      orderBy: { position: 'asc' },
    });
    if (next) redirect(`/learn/${courseSlug}/${next.slug}`);
    redirect(`/learn/${courseSlug}?completed=1`);
  }

  redirect(`/learn/${courseSlug}/${lessonSlug}`);
}

/** Records that the learner opened a lesson, so "Continue learning" is accurate. */
export async function markLessonViewedAction(lessonId: string): Promise<void> {
  const session = await getSession();
  if (!session) return;

  const context = await requireEnrollment(session.userId, lessonId);
  if (!context) return;

  await prisma.enrollment.update({
    where: { userId_courseId: { userId: session.userId, courseId: context.lesson.course.id } },
    data: { lastViewedLessonId: lessonId },
  });
}

const noteSchema = z.object({
  lessonId: z.string().min(1),
  body: z.string().trim().max(5000),
});

export async function saveNoteAction(
  _prev: LearningState,
  formData: FormData,
): Promise<LearningState> {
  const t = getDictionary(await getLocale());
  const session = await getSession();
  if (!session) return { ok: false, error: t.errors.unauthorized };

  const parsed = noteSchema.safeParse({
    lessonId: formData.get('lessonId'),
    body: formData.get('body'),
  });
  if (!parsed.success) return { ok: false, error: t.errors.generic };

  const context = await requireEnrollment(session.userId, parsed.data.lessonId);
  if (!context) return { ok: false, error: t.errors.forbidden };

  if (parsed.data.body.length === 0) {
    await prisma.note
      .delete({ where: { userId_lessonId: { userId: session.userId, lessonId: parsed.data.lessonId } } })
      .catch(() => null);
    return { ok: true, message: t.player.notesSaved };
  }

  await prisma.note.upsert({
    where: { userId_lessonId: { userId: session.userId, lessonId: parsed.data.lessonId } },
    create: { userId: session.userId, lessonId: parsed.data.lessonId, body: parsed.data.body },
    update: { body: parsed.data.body },
  });

  return { ok: true, message: t.player.notesSaved };
}

/** Grades a quiz submission on the server and stores the attempt. */
export async function submitQuizAction(
  _prev: LearningState,
  formData: FormData,
): Promise<LearningState> {
  const t = getDictionary(await getLocale());
  const session = await getSession();
  if (!session) return { ok: false, error: t.errors.unauthorized };

  const quizId = String(formData.get('quizId') ?? '');
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: { questions: { include: { answers: true }, orderBy: { position: 'asc' } } },
  });
  if (!quiz) return { ok: false, error: t.errors.generic };

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.userId, courseId: quiz.courseId } },
  });
  if (!enrollment) return { ok: false, error: t.course.reviewOnlyEnrolled };

  const chosen: Record<string, string> = {};
  for (const question of quiz.questions) {
    const value = formData.get(`q_${question.id}`);
    if (!value || String(value).trim().length === 0) {
      return { ok: false, error: t.quiz.answerAll };
    }
    chosen[question.id] = String(value);
  }

  let earned = 0;
  let possible = 0;
  for (const question of quiz.questions) {
    possible += question.points;
    const answer = question.answers.find((item) => item.id === chosen[question.id]);
    if (answer?.isCorrect) earned += question.points;
  }

  const score = possible === 0 ? 0 : Math.round((earned / possible) * 100);
  const passed = score >= quiz.passingScore;

  const attempt = await prisma.quizAttempt.create({
    data: { quizId: quiz.id, userId: session.userId, score, passed, answers: chosen },
  });

  revalidatePath('/dashboard/quizzes');
  redirect(`/quiz/${quiz.id}/result/${attempt.id}`);
}

/** Issues the certificate once every lesson in the course is complete. */
export async function claimCertificateAction(formData: FormData): Promise<void> {
  const session = await getSession();
  const courseSlug = String(formData.get('courseSlug') ?? '');
  if (!session) redirect(`/login?next=${encodeURIComponent(`/learn/${courseSlug}`)}`);

  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    include: { instructor: { include: { user: { select: { name: true } } } } },
  });
  if (!course) redirect('/dashboard');

  const { progressPct } = await recalculateProgress(session.userId, course.id).catch(() => ({
    progressPct: 0,
  }));
  if (progressPct < 100) redirect(`/learn/${courseSlug}`);

  const existing = await prisma.certificate.findUnique({
    where: { userId_courseId: { userId: session.userId, courseId: course.id } },
  });
  if (existing) redirect(`/certificates/${existing.certificateId}`);

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user) redirect('/login');

  const certificateId = `BARO-${new Date().getFullYear()}-${course.slug
    .slice(0, 3)
    .toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

  const certificate = await prisma.certificate.create({
    data: {
      certificateId,
      userId: session.userId,
      courseId: course.id,
      studentName: user.name,
      courseTitle: course.title,
      instructorName: course.instructor.user.name,
    },
  });

  revalidatePath('/dashboard/certificates');
  redirect(`/certificates/${certificate.certificateId}`);
}
