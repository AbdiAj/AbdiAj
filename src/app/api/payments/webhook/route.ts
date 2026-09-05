import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * Gateway webhook.
 *
 * Stripe and the local mobile-money providers all confirm payments out of band.
 * Point the provider at POST /api/payments/webhook and it will settle the payment
 * and grant course access. Set PAYMENTS_WEBHOOK_SECRET and send it as the
 * `x-baro-signature` header (Stripe: verify the Stripe-Signature header here instead).
 */
export async function POST(request: Request) {
  const secret = process.env.PAYMENTS_WEBHOOK_SECRET;
  if (secret && request.headers.get('x-baro-signature') !== secret) {
    return NextResponse.json({ ok: false, error: 'Invalid signature' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    reference?: string;
    status?: string;
    providerRef?: string;
  } | null;

  if (!body?.reference || !body.status) {
    return NextResponse.json({ ok: false, error: 'reference and status are required' }, { status: 400 });
  }

  const payment = await prisma.payment.findUnique({ where: { reference: body.reference } });
  if (!payment) {
    return NextResponse.json({ ok: false, error: 'Unknown reference' }, { status: 404 });
  }

  const status = body.status.toUpperCase();
  if (!['PENDING', 'PAID', 'FAILED', 'REFUNDED'].includes(status)) {
    return NextResponse.json({ ok: false, error: 'Unknown status' }, { status: 400 });
  }

  await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: status as 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED',
      providerRef: body.providerRef ?? payment.providerRef,
    },
  });

  // A settled course payment grants access; a refund removes it.
  if (payment.courseId) {
    if (status === 'PAID') {
      const firstLesson = await prisma.lesson.findFirst({
        where: { courseId: payment.courseId },
        orderBy: { position: 'asc' },
      });
      await prisma.enrollment.upsert({
        where: { userId_courseId: { userId: payment.userId, courseId: payment.courseId } },
        create: {
          userId: payment.userId,
          courseId: payment.courseId,
          lastViewedLessonId: firstLesson?.id ?? null,
        },
        update: {},
      });
    }
    if (status === 'REFUNDED') {
      await prisma.enrollment
        .delete({
          where: { userId_courseId: { userId: payment.userId, courseId: payment.courseId } },
        })
        .catch(() => null);
    }
  }

  return NextResponse.json({ ok: true, reference: payment.reference, status });
}
