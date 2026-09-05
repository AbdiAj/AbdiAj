import type { Metadata } from 'next';
import Link from 'next/link';
import { getI18n } from '@/i18n';
import { getSession } from '@/lib/auth';
import Reveal from '@/components/Reveal';
import Faq from '@/components/Faq';
import { CheckIcon, SparkIcon } from '@/components/Icons';
import { cn } from '@/lib/utils';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Baro Academy pricing: start free, or choose Basic ($9/month) or Premium ($19/month) for full access, mentoring and verified certificates.',
  alternates: { canonical: '/pricing' },
  openGraph: { title: 'Pricing | Baro Academy', url: '/pricing' },
};

export const dynamic = 'force-dynamic';

export default async function PricingPage() {
  const { t } = await getI18n();
  const session = await getSession();

  const plans = [
    { key: 'free' as const, plan: t.pricing.plans.free, popular: false, href: session ? '/courses?price=free' : '/register' },
    { key: 'basic' as const, plan: t.pricing.plans.basic, popular: false, href: '/checkout/plan/basic' },
    { key: 'premium' as const, plan: t.pricing.plans.premium, popular: true, href: '/checkout/plan/premium' },
  ];

  const faqs = [
    {
      q: 'Ma bixin karaa EVC Plus ama eDahab?',
      a: 'Haa. Waxaad ku bixin kartaa EVC Plus, eDahab, wareejin bangi ama kaarka (Stripe). Bogga lacag bixinta ayaa doorasho kasta lagu heli karaa.',
    },
    {
      q: 'Ma joojin karaa qorshaha wakhti kasta?',
      a: 'Haa. Qorshayaashu ma laha heshiis muddo dheer. Waad joojin kartaa wakhti kasta, waxaadna sii isticmaali kartaa ilaa dhammaadka muddada aad bixisay.',
    },
    {
      q: 'Ma helayaa shahaado koorsooyinka bilaashka ah?',
      a: 'Haa. Koorso kasta oo aad 100% dhammeyso — bilaash ama lacag — waxay ku siinaysaa shahaado leh lambar gaar ah oo la xaqiijin karo.',
    },
    {
      q: 'Do I keep access to a course I bought if I cancel my plan?',
      a: 'Yes. Individual course purchases are lifetime access. A subscription plan only affects courses included with that plan.',
    },
    {
      q: 'Ma jiraa qiimo koox ama shirkad?',
      a: `Haa. Waxaan bixinnaa qiimo gaar ah kooxaha ka badan 5 qof. Nala soo xiriir ${site.email} si aan qorshe kuu diyaarinno.`,
    },
  ];

  return (
    <>
      <section className="gradient-hero border-b border-ink-100">
        <div className="container-page py-12 text-center sm:py-16">
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl lg:text-5xl">
            {t.pricing.title}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-ink-600 sm:text-lg">
            {t.pricing.subtitle}
          </p>
        </div>
      </section>

      <section className="container-page section">
        <div className="grid gap-6 lg:grid-cols-3">
          {plans.map((item, index) => (
            <Reveal key={item.key} delay={index * 70} className="h-full">
              <div
                className={cn(
                  'relative flex h-full flex-col rounded-2xl border bg-white p-7 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift',
                  item.popular ? 'border-brand-500 ring-2 ring-brand-100' : 'border-ink-100',
                )}
              >
                {item.popular && (
                  <span className="badge absolute -top-3 start-7 bg-brand-600 text-white shadow-sm">
                    <SparkIcon width={12} height={12} />
                    {t.pricing.mostPopular}
                  </span>
                )}

                <h2 className="text-lg font-bold">{item.plan.name}</h2>
                <p className="mt-1.5 min-h-[2.5rem] text-sm text-ink-500">{item.plan.tagline}</p>

                <p className="mt-5 flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-extrabold">{item.plan.price}</span>
                  <span className="text-sm text-ink-500">
                    {item.key === 'free' ? t.pricing.forever : t.pricing.monthly}
                  </span>
                </p>

                <Link
                  href={item.href}
                  className={cn('mt-6 w-full', item.popular ? 'btn-primary' : 'btn-secondary')}
                >
                  {t.pricing.getStarted}
                </Link>

                <ul className="mt-7 space-y-3 border-t border-ink-100 pt-6 text-sm">
                  {item.plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-ink-600">
                      <CheckIcon
                        width={17}
                        height={17}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-ink-100 bg-ink-50/60 section">
        <div className="container-page max-w-3xl">
          <h2 className="section-title text-center">{t.pricing.faqTitle}</h2>
          <div className="mt-8">
            <Faq items={faqs.map((item) => ({ question: item.q, answer: item.a }))} />
          </div>
        </div>
      </section>
    </>
  );
}
