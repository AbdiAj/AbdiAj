'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { getDictionary, getLocale } from '@/i18n';
import { newReference } from '@/lib/payments';

export type ActionState = { ok: boolean; error?: string; message?: string };

/**
 * Enrolls the current user. Free courses enroll immediately; paid courses are
 * redirected to checkout, which enrolls after a successful payment.
 */
export async function enrollAction(formData: FormData): Promise<void> {
  const session = await getSession();
  const slug = String(formData.get('slug') ?? '');

  if (!session) redirect(`/login?next=${encodeURIComponent(`/courses/${slug}`)}`);

  const course = await prisma.course.findUnique({ where: { slug } });
  if (!course) redirect('/courses');

  const existing = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.userId, courseId: course.id } },
  });
  if (existing) redirect(`/learn/${course.slug}`);

  if (course.price > 0) redirect(`/checkout/${course.slug}`);

  const firstLesson = await prisma.lesson.findFirst({
    where: { courseId: course.id },
    orderBy: { position: 'asc' },
  });

  await prisma.enrollment.create({
    data: {
      userId: session.userId,
      courseId: course.id,
      lastViewedLessonId: firstLesson?.id ?? null,
    },
  });

  await prisma.payment.create({
    data: {
      reference: newReference(),
      userId: session.userId,
      courseId: course.id,
      amount: 0,
      status: 'PAID',
      provider: 'FREE',
    },
  });

  revalidatePath('/dashboard');
  revalidatePath(`/courses/${course.slug}`);
  redirect(firstLesson ? `/learn/${course.slug}/${firstLesson.slug}` : `/learn/${course.slug}`);
}

export async function toggleSavedCourseAction(formData: FormData): Promise<void> {
  const session = await getSession();
  const slug = String(formData.get('slug') ?? '');
  if (!session) redirect(`/login?next=${encodeURIComponent(`/courses/${slug}`)}`);

  const course = await prisma.course.findUnique({ where: { slug } });
  if (!course) return;

  const existing = await prisma.savedCourse.findUnique({
    where: { userId_courseId: { userId: session.userId, courseId: course.id } },
  });

  if (existing) {
    await prisma.savedCourse.delete({ where: { id: existing.id } });
  } else {
    await prisma.savedCourse.create({ data: { userId: session.userId, courseId: course.id } });
  }

  revalidatePath(`/courses/${slug}`);
  revalidatePath('/dashboard/saved');
}

const reviewSchema = z.object({
  slug: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().min(10).max(2000),
});

export async function submitReviewAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const t = getDictionary(await getLocale());
  const session = await getSession();
  if (!session) return { ok: false, error: t.errors.unauthorized };

  const parsed = reviewSchema.safeParse({
    slug: formData.get('slug'),
    rating: formData.get('rating'),
    title: formData.get('title') ?? undefined,
    body: formData.get('body'),
  });
  if (!parsed.success) return { ok: false, error: t.errors.generic };

  const course = await prisma.course.findUnique({ where: { slug: parsed.data.slug } });
  if (!course) return { ok: false, error: t.errors.generic };

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.userId, courseId: course.id } },
  });
  if (!enrollment) return { ok: false, error: t.course.reviewOnlyEnrolled };

  await prisma.review.upsert({
    where: { userId_courseId: { userId: session.userId, courseId: course.id } },
    create: {
      userId: session.userId,
      courseId: course.id,
      rating: parsed.data.rating,
      title: parsed.data.title || null,
      body: parsed.data.body,
    },
    update: {
      rating: parsed.data.rating,
      title: parsed.data.title || null,
      body: parsed.data.body,
    },
  });

  revalidatePath(`/courses/${course.slug}`);
  return { ok: true, message: t.course.reviewThanks };
}
