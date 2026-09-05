'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { PaymentProvider } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { createCharge, isSandboxMode, newReference } from '@/lib/payments';
import { PLAN_PRICES } from '@/lib/plans';

const PROVIDERS: Record<string, PaymentProvider> = {
  stripe: 'STRIPE',
  evc: 'EVC_PLUS',
  edahab: 'EDAHAB',
  bank: 'BANK_TRANSFER',
};

/**
 * Single entry point for paying: a course purchase or a subscription plan.
 * The gateway call is delegated to lib/payments so Stripe or a local provider
 * can be swapped in without touching this flow.
 */
export async function payAction(formData: FormData): Promise<void> {
  const session = await getSession();
  const courseSlug = String(formData.get('courseSlug') ?? '');
  const plan = String(formData.get('plan') ?? '');
  const method = String(formData.get('method') ?? 'stripe');
  const simulate = formData.get('simulate') === 'fail' ? 'fail' : 'success';
  const phone = String(formData.get('phone') ?? '');

  const returnPath = courseSlug ? `/checkout/${courseSlug}` : `/checkout/plan/${plan}`;
  if (!session) redirect(`/login?next=${encodeURIComponent(returnPath)}`);

  const course = courseSlug ? await prisma.course.findUnique({ where: { slug: courseSlug } }) : null;
  const amount = course ? course.price : (PLAN_PRICES[plan] ?? 0);
  if (!course && !PLAN_PRICES[plan]) redirect('/pricing');

  const reference = newReference();
  // In sandbox mode every record is stored as SANDBOX so no row can be mistaken
  // for a real settled payment later.
  const provider = isSandboxMode() ? 'SANDBOX' : (PROVIDERS[method] ?? 'STRIPE');

  const payment = await prisma.payment.create({
    data: {
      reference,
      userId: session.userId,
      courseId: course?.id ?? null,
      plan: course ? null : plan,
      amount,
      currency: 'USD',
      status: 'PENDING',
      provider,
    },
  });

  const result = await createCharge({
    reference,
    amountCents: amount,
    currency: 'USD',
    provider,
    customerEmail: session.email,
    description: course ? course.title : `Baro Academy ${plan} plan`,
    phone: phone || undefined,
    simulate,
  });

  if (result.status === 'PENDING') {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { providerRef: result.providerRef },
    });
    redirect(result.redirectUrl);
  }

  await prisma.payment.update({
    where: { id: payment.id },
    data: { status: result.status, providerRef: result.providerRef },
  });

  if (result.status === 'FAILED') {
    redirect(`/checkout/status?ref=${reference}&state=failed`);
  }

  // Paid: grant access.
  if (course) {
    const firstLesson = await prisma.lesson.findFirst({
      where: { courseId: course.id },
      orderBy: { position: 'asc' },
    });
    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: session.userId, courseId: course.id } },
      create: {
        userId: session.userId,
        courseId: course.id,
        lastViewedLessonId: firstLesson?.id ?? null,
      },
      update: {},
    });
    revalidatePath('/learn', 'layout');
    revalidatePath(`/courses/${course.slug}`);
  }

  revalidatePath('/dashboard');
  redirect(`/checkout/status?ref=${reference}&state=success`);
}
