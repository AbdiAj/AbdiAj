import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getI18n, format } from '@/i18n';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { CheckIcon, CloseIcon, InfoIcon } from '@/components/Icons';
import { formatPrice, formatDate } from '@/lib/utils';

type SearchParams = Promise<{ ref?: string; state?: string }>;

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Payment status',
  robots: { index: false, follow: false },
};

export default async function CheckoutStatusPage({ searchParams }: { searchParams: SearchParams }) {
  const { ref, state } = await searchParams;
  const { t, locale } = await getI18n();
  const user = await requireUser();

  if (!ref) redirect('/dashboard');

  const payment = await prisma.payment.findUnique({
    where: { reference: ref },
    include: { course: { select: { slug: true, title: true } } },
  });
  if (!payment || payment.userId !== user.id) redirect('/dashboard');

  const success = payment.status === 'PAID' && state !== 'failed';
  const sandbox = payment.provider === 'SANDBOX';

  return (
    <div className="bg-ink-50/60 py-12 sm:py-20">
      <div className="container-page max-w-2xl">
        <div className="rounded-2xl border border-ink-100 bg-white p-8 text-center shadow-card sm:p-12">
          <span
            className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-white ${
              success ? 'bg-emerald-500' : 'bg-red-500'
            }`}
          >
            {success ? <CheckIcon width={28} height={28} /> : <CloseIcon width={28} height={28} />}
          </span>

          {sandbox && (
            <p className="badge mx-auto mt-5 w-fit bg-amber-100 text-amber-800">
              {t.checkout.sandboxBadge}
            </p>
          )}

          <h1 className="mt-6 font-display text-2xl font-extrabold sm:text-3xl">
            {success ? t.checkout.successTitle : t.checkout.failedTitle}
          </h1>
          <p className="mt-3 text-ink-600">
            {success ? format(t.checkout.successBody, { ref: payment.reference }) : t.checkout.failedBody}
          </p>

          {sandbox && (
            <p className="mx-auto mt-4 flex max-w-md items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-start text-xs leading-relaxed text-amber-900">
              <InfoIcon width={15} height={15} className="mt-0.5 shrink-0" />
              {t.checkout.sandboxStatusNote}
            </p>
          )}

          <dl className="mx-auto mt-8 max-w-sm space-y-2.5 rounded-xl bg-ink-50 p-5 text-start text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">{t.checkout.orderSummary}</dt>
              <dd className="font-medium text-ink-800">
                {payment.course?.title ?? `${payment.plan} ${t.checkout.plan}`}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">{t.checkout.total}</dt>
              <dd className="font-semibold text-ink-900">
                {formatPrice(payment.amount, locale, t.common.free)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">{t.common.status}</dt>
              <dd className="font-medium text-ink-800">{payment.status}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">{t.common.date}</dt>
              <dd className="font-medium text-ink-800">{formatDate(payment.createdAt, locale)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-ink-200 pt-2.5">
              <dt className="text-ink-500">Ref</dt>
              <dd className="font-mono text-xs text-ink-700">{payment.reference}</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {success ? (
              <>
                <Link
                  href={payment.course ? `/learn/${payment.course.slug}` : '/dashboard'}
                  className="btn-primary"
                >
                  {t.checkout.startLearning}
                </Link>
                <Link href="/dashboard" className="btn-secondary">
                  {t.nav.dashboard}
                </Link>
              </>
            ) : (
              <>
                <Link
                  href={payment.course ? `/checkout/${payment.course.slug}` : `/checkout/plan/${payment.plan}`}
                  className="btn-primary"
                >
                  {t.checkout.tryAgain}
                </Link>
                <Link href="/contact" className="btn-secondary">
                  {t.nav.contact}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
