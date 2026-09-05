'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import type { Level, Role } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { slugify } from '@/lib/utils';

export type AdminState = { ok: boolean; error?: string; message?: string };

async function assertAdmin() {
  const session = await getSession();
  if (!session) redirect('/login?next=/admin');
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { role: true },
  });
  if (user?.role !== 'ADMIN') redirect('/dashboard?error=forbidden');
  return session;
}

/* -------------------------------------------------------------------- courses */

const courseSchema = z.object({
  title: z.string().trim().min(4).max(160),
  slug: z.string().trim().min(3).max(90),
  subtitle: z.string().trim().min(4).max(220),
  description: z.string().trim().min(10).max(6000),
  categoryId: z.string().min(1),
  instructorId: z.string().min(1),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  language: z.enum(['so', 'en', 'ar']),
  price: z.coerce.number().int().min(0).max(100000),
  compareAtPrice: z.coerce.number().int().min(0).max(100000).optional(),
  thumbnail: z.string().trim().min(1).max(300),
  requirements: z.string().optional(),
  outcomes: z.string().optional(),
  tags: z.string().optional(),
  published: z.coerce.boolean().optional(),
  featured: z.coerce.boolean().optional(),
});

function toList(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export async function saveCourseAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = String(formData.get('id') ?? '');

  const parsed = courseSchema.safeParse({
    title: formData.get('title'),
    slug: formData.get('slug') || slugify(String(formData.get('title') ?? '')),
    subtitle: formData.get('subtitle'),
    description: formData.get('description'),
    categoryId: formData.get('categoryId'),
    instructorId: formData.get('instructorId'),
    level: formData.get('level') ?? 'BEGINNER',
    language: formData.get('language') ?? 'so',
    price: formData.get('price') ?? 0,
    compareAtPrice: formData.get('compareAtPrice') || undefined,
    thumbnail: formData.get('thumbnail') || '/courses/lesson-poster.svg',
    requirements: formData.get('requirements') ?? '',
    outcomes: formData.get('outcomes') ?? '',
    tags: formData.get('tags') ?? '',
    published: formData.get('published') === 'on',
    featured: formData.get('featured') === 'on',
  });

  if (!parsed.success) redirect(`/admin/courses${id ? `/${id}` : '/new'}?error=invalid`);

  const data = {
    title: parsed.data.title,
    slug: slugify(parsed.data.slug),
    subtitle: parsed.data.subtitle,
    description: parsed.data.description,
    categoryId: parsed.data.categoryId,
    instructorId: parsed.data.instructorId,
    level: parsed.data.level as Level,
    language: parsed.data.language,
    price: parsed.data.price,
    compareAtPrice: parsed.data.compareAtPrice || null,
    thumbnail: parsed.data.thumbnail,
    requirements: toList(parsed.data.requirements),
    outcomes: toList(parsed.data.outcomes),
    tags: toList(parsed.data.tags).map((tag) => tag.toLowerCase()),
    published: Boolean(parsed.data.published),
    featured: Boolean(parsed.data.featured),
  };

  const course = id
    ? await prisma.course.update({ where: { id }, data })
    : await prisma.course.create({ data });

  revalidatePath('/admin/courses');
  revalidatePath('/courses');
  revalidatePath(`/courses/${course.slug}`);
  redirect(`/admin/courses/${course.id}?saved=1`);
}

export async function deleteCourseAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = String(formData.get('id') ?? '');
  if (id) await prisma.course.delete({ where: { id } }).catch(() => null);

  revalidatePath('/admin/courses');
  revalidatePath('/courses');
  redirect('/admin/courses?deleted=1');
}

/* -------------------------------------------------------------------- lessons */

const lessonSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().trim().min(3).max(180),
  section: z.string().trim().min(1).max(80),
  content: z.string().trim().min(5).max(20000),
  videoUrl: z.string().trim().max(500).optional(),
  durationMin: z.coerce.number().int().min(1).max(600),
  position: z.coerce.number().int().min(1).max(999).optional(),
  isPreview: z.coerce.boolean().optional(),
});

export async function saveLessonAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = String(formData.get('id') ?? '');

  const parsed = lessonSchema.safeParse({
    courseId: formData.get('courseId'),
    title: formData.get('title'),
    section: formData.get('section') || 'Introduction',
    content: formData.get('content'),
    videoUrl: formData.get('videoUrl') || undefined,
    durationMin: formData.get('durationMin') || 5,
    position: formData.get('position') || undefined,
    isPreview: formData.get('isPreview') === 'on',
  });

  if (!parsed.success) {
    redirect(`/admin/courses/${formData.get('courseId')}/lessons/${id || 'new'}?error=invalid`);
  }

  const count = await prisma.lesson.count({ where: { courseId: parsed.data.courseId } });
  const position = parsed.data.position ?? count + 1;
  const slug = `${position}-${slugify(parsed.data.title) || 'lesson'}`;

  const data = {
    courseId: parsed.data.courseId,
    title: parsed.data.title,
    slug,
    section: parsed.data.section,
    description: parsed.data.content.split('\n')[0].slice(0, 180),
    content: parsed.data.content,
    videoUrl: parsed.data.videoUrl || null,
    type: parsed.data.videoUrl ? ('VIDEO' as const) : ('ARTICLE' as const),
    durationMin: parsed.data.durationMin,
    position,
    isPreview: Boolean(parsed.data.isPreview),
  };

  if (id) {
    await prisma.lesson.update({ where: { id }, data });
  } else {
    await prisma.lesson.create({ data });
  }

  // Keep the course's total duration in step with its lessons.
  const lessons = await prisma.lesson.findMany({
    where: { courseId: parsed.data.courseId },
    select: { durationMin: true },
  });
  await prisma.course.update({
    where: { id: parsed.data.courseId },
    data: { durationMin: lessons.reduce((sum, lesson) => sum + lesson.durationMin, 0) },
  });

  revalidatePath(`/admin/courses/${parsed.data.courseId}`);
  redirect(`/admin/courses/${parsed.data.courseId}?saved=1`);
}

export async function deleteLessonAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = String(formData.get('id') ?? '');
  const courseId = String(formData.get('courseId') ?? '');
  if (id) await prisma.lesson.delete({ where: { id } }).catch(() => null);

  revalidatePath(`/admin/courses/${courseId}`);
  redirect(`/admin/courses/${courseId}?deleted=1`);
}

/* --------------------------------------------------------------------- quizzes */

export async function saveQuizAction(formData: FormData): Promise<void> {
  await assertAdmin();

  const id = String(formData.get('id') ?? '');
  const courseId = String(formData.get('courseId') ?? '');
  const lessonId = String(formData.get('lessonId') ?? '');
  const title = String(formData.get('title') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const passingScore = Number(formData.get('passingScore') ?? 70);

  if (!courseId || title.length < 3) redirect(`/admin/courses/${courseId}?error=invalid`);

  // Questions arrive as q0_prompt, q0_explanation, q0_a0..q0_a3, q0_correct
  const questions: {
    prompt: string;
    explanation: string;
    correct: number;
    answers: string[];
  }[] = [];

  for (let index = 0; index < 20; index += 1) {
    const prompt = formData.get(`q${index}_prompt`);
    if (!prompt) continue;
    const answers: string[] = [];
    for (let answerIndex = 0; answerIndex < 6; answerIndex += 1) {
      const answer = formData.get(`q${index}_a${answerIndex}`);
      if (answer && String(answer).trim()) answers.push(String(answer).trim());
    }
    if (answers.length < 2) continue;
    questions.push({
      prompt: String(prompt).trim(),
      explanation: String(formData.get(`q${index}_explanation`) ?? '').trim(),
      correct: Number(formData.get(`q${index}_correct`) ?? 0),
      answers,
    });
  }

  if (questions.length === 0) redirect(`/admin/courses/${courseId}?error=noquestions`);

  const quizData = {
    courseId,
    lessonId: lessonId || null,
    title,
    description,
    passingScore: Number.isFinite(passingScore) ? Math.min(100, Math.max(1, passingScore)) : 70,
  };

  const quiz = id
    ? await prisma.quiz.update({ where: { id }, data: quizData })
    : await prisma.quiz.create({ data: quizData });

  // Replace the question set wholesale — simplest correct behaviour for an editor.
  await prisma.question.deleteMany({ where: { quizId: quiz.id } });
  for (const [index, question] of questions.entries()) {
    await prisma.question.create({
      data: {
        quizId: quiz.id,
        prompt: question.prompt,
        explanation: question.explanation || null,
        position: index + 1,
        answers: {
          create: question.answers.map((text, answerIndex) => ({
            text,
            isCorrect: answerIndex === question.correct,
            position: answerIndex + 1,
          })),
        },
      },
    });
  }

  revalidatePath(`/admin/courses/${courseId}`);
  redirect(`/admin/courses/${courseId}?saved=1`);
}

export async function deleteQuizAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = String(formData.get('id') ?? '');
  const courseId = String(formData.get('courseId') ?? '');
  if (id) await prisma.quiz.delete({ where: { id } }).catch(() => null);

  revalidatePath(`/admin/courses/${courseId}`);
  redirect(`/admin/courses/${courseId}?deleted=1`);
}

/* ----------------------------------------------------------------------- users */

export async function setUserRoleAction(formData: FormData): Promise<void> {
  const session = await assertAdmin();
  const id = String(formData.get('id') ?? '');
  const role = String(formData.get('role') ?? 'STUDENT') as Role;

  // An admin must not lock themselves out of the admin area.
  if (id && id !== session.userId) {
    await prisma.user.update({ where: { id }, data: { role } });

    if (role === 'INSTRUCTOR') {
      const user = await prisma.user.findUnique({ where: { id }, include: { instructor: true } });
      if (user && !user.instructor) {
        await prisma.instructor.create({
          data: {
            userId: id,
            slug: `${slugify(user.name)}-${id.slice(-4)}`,
            headline: 'Instructor at Baro Academy',
            bio: user.bio ?? 'Instructor at Baro Academy.',
            skills: [],
          },
        });
      }
    }
  }

  revalidatePath('/admin/students');
  revalidatePath('/admin/instructors');
  redirect('/admin/students?saved=1');
}

export async function deleteUserAction(formData: FormData): Promise<void> {
  const session = await assertAdmin();
  const id = String(formData.get('id') ?? '');
  if (id && id !== session.userId) {
    await prisma.user.delete({ where: { id } }).catch(() => null);
  }
  revalidatePath('/admin/students');
  redirect('/admin/students?deleted=1');
}

/* ------------------------------------------------------------------ moderation */

export async function toggleReviewAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = String(formData.get('id') ?? '');
  const review = await prisma.review.findUnique({ where: { id } });
  if (review) {
    await prisma.review.update({ where: { id }, data: { approved: !review.approved } });
  }
  revalidatePath('/admin/reviews');
  redirect('/admin/reviews?saved=1');
}

export async function deleteReviewAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = String(formData.get('id') ?? '');
  if (id) await prisma.review.delete({ where: { id } }).catch(() => null);
  revalidatePath('/admin/reviews');
  redirect('/admin/reviews?deleted=1');
}

export async function deleteEnrollmentAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = String(formData.get('id') ?? '');
  if (id) await prisma.enrollment.delete({ where: { id } }).catch(() => null);
  revalidatePath('/admin/enrollments');
  redirect('/admin/enrollments?deleted=1');
}

export async function markMessageHandledAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = String(formData.get('id') ?? '');
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (message) {
    await prisma.contactMessage.update({ where: { id }, data: { handled: !message.handled } });
  }
  revalidatePath('/admin/messages');
  redirect('/admin/messages?saved=1');
}

export async function updatePaymentStatusAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = String(formData.get('id') ?? '');
  const status = String(formData.get('status') ?? 'PAID');
  if (id && ['PENDING', 'PAID', 'FAILED', 'REFUNDED'].includes(status)) {
    await prisma.payment.update({
      where: { id },
      data: { status: status as 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED' },
    });
  }
  revalidatePath('/admin/payments');
  redirect('/admin/payments?saved=1');
}
