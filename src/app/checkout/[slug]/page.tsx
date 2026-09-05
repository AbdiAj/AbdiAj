import Image from 'next/image';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getI18n } from '@/i18n';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import CheckoutForm from '@/components/CheckoutForm';
import { isSandboxMode } from '@/lib/payments';
import { ChevronLeft, CheckIcon } from '@/components/Icons';
import { formatPrice, formatDuration } from '@/lib/utils';

type Params = Promise<{ slug: string }>;

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Checkout', robots: { index: false, follow: false } };

export default async function CourseCheckoutPage({ params }: { params: Params }) {
  const { slug } = await params;
  const { t, locale } = await getI18n();
  const user = await requireUser(`/login?next=${encodeURIComponent(`/checkout/${slug}`)}`);

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      instructor: { include: { user: { select: { name: true } } } },
      _count: { select: { lessons: true } },
    },
  });
  if (!course) notFound();

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: user.id, courseId: course.id } },
  });
  if (enrollment) redirect(`/learn/${course.slug}`);
  if (course.price === 0) redirect(`/courses/${course.slug}`);

  const discount = course.compareAtPrice ? course.compareAtPrice - course.price : 0;

  return (
    <div className="bg-ink-50/60 py-8 sm:py-12">
      <div className="container-page max-w-5xl">
        <Link
          href={`/courses/${course.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-brand-700"
        >
          <ChevronLeft width={16} height={16} className="rtl:rotate-180" />
          {t.checkout.backToCourse}
        </Link>

        <h1 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">{t.checkout.title}</h1>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
            <CheckoutForm
              courseSlug={course.slug}
              sandbox={isSandboxMode()}
              amountLabel={formatPrice(course.price, locale, t.common.free)}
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

              <div className="flex gap-3 p-5">
                <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-ink-100">
                  <Image
                    src={course.thumbnail}
                    alt={course.title}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-2 block text-sm font-semibold">{course.title}</span>
                  <span className="mt-1 block text-xs text-ink-500">
                    {course.instructor.user.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-400">
                    {course._count.lessons} {t.common.lessons} ·{' '}
                    {formatDuration(course.durationMin, t)}
                  </span>
                </span>
              </div>

              <dl className="space-y-2.5 border-t border-ink-100 p-5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-500">{t.checkout.subtotal}</dt>
                  <dd className="font-medium">
                    {formatPrice(course.compareAtPrice ?? course.price, locale, t.common.free)}
                  </dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <dt>{t.checkout.discount}</dt>
                    <dd className="font-medium">
                      −{formatPrice(discount, locale, t.common.free)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-ink-100 pt-3 text-base">
                  <dt className="font-semibold">{t.checkout.total}</dt>
                  <dd className="font-display text-xl font-extrabold">
                    {formatPrice(course.price, locale, t.common.free)}
                  </dd>
                </div>
              </dl>

              <ul className="space-y-2 border-t border-ink-100 p-5 text-xs text-ink-600">
                {[t.course.includeAccess, t.course.includeCertificate, t.course.includeResources].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckIcon width={14} height={14} className="text-emerald-600" />
                      {item}
                    </li>
                  ),
                )}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
