import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getI18n } from '@/i18n';
import { requireUser } from '@/lib/auth';
import CheckoutForm from '@/components/CheckoutForm';
import { isSandboxMode } from '@/lib/payments';
import { PLAN_PRICES } from '@/lib/plans';
import { ChevronLeft, CheckIcon } from '@/components/Icons';
import { formatPrice } from '@/lib/utils';

type Params = Promise<{ plan: string }>;

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Checkout', robots: { index: false, follow: false } };

export default async function PlanCheckoutPage({ params }: { params: Params }) {
  const { plan } = await params;
  const { t, locale } = await getI18n();
  await requireUser(`/login?next=${encodeURIComponent(`/checkout/plan/${plan}`)}`);

  const price = PLAN_PRICES[plan];
  if (!price) notFound();

  const details = plan === 'premium' ? t.pricing.plans.premium : t.pricing.plans.basic;

  return (
    <div className="bg-ink-50/60 py-8 sm:py-12">
      <div className="container-page max-w-5xl">
        <Link
          href="/pricing"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-brand-700"
        >
          <ChevronLeft width={16} height={16} className="rtl:rotate-180" />
          {t.nav.pricing}
        </Link>

        <h1 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">{t.checkout.title}</h1>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
            <CheckoutForm
              plan={plan}
              sandbox={isSandboxMode()}
              amountLabel={formatPrice(price, locale, t.common.free)}
              strings={{
                paymentMethod: t.checkout.paymentMethod,
                methods: t.checkout.methods,
                methodNote: t.checkout.methodNote,
                phoneLabel: t.checkout.phoneLabel,
                payNow: t.checkout.payNow,
                processing: t.checkout.processing,
                securedBy: t.checkout.securedBy,
                simulate: t.checkout.simulate,
                simulateSuccess: t.checkout.simulateSuccess,
                simulateFail: t.checkout.simulateFail,
                sandboxBadge: t.checkout.sandboxBadge,
                sandboxTitle: t.checkout.sandboxTitle,
                sandboxBody: t.checkout.sandboxBody,
                liveBadge: t.checkout.liveBadge,
              }}
            />
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card">
              <div className="border-b border-ink-100 p-5">
                <h2 className="font-bold">{t.checkout.orderSummary}</h2>
              </div>
              <div className="p-5">
                <p className="text-xs uppercase tracking-wide text-ink-400">{t.checkout.plan}</p>
                <p className="mt-1 text-lg font-bold">{details.name}</p>
                <p className="mt-1 text-sm text-ink-500">{details.tagline}</p>

                <ul className="mt-4 space-y-2 text-sm text-ink-600">
                  {details.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <CheckIcon width={15} height={15} className="mt-0.5 shrink-0 text-emerald-600" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <dl className="flex justify-between border-t border-ink-100 p-5">
                <dt className="font-semibold">{t.checkout.total}</dt>
                <dd className="font-display text-xl font-extrabold">
                  {formatPrice(price, locale, t.common.free)}
                  <span className="ms-1 text-xs font-normal text-ink-500">
                    /{t.pricing.monthly}
                  </span>
                </dd>
              </dl>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
