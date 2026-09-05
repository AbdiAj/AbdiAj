import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { getI18n } from '@/i18n';
import {
  getFeaturedCourses,
  getLatestCourses,
  getCategoriesWithCounts,
  getPlatformStats,
  getInstructors,
} from '@/lib/queries';
import { prisma } from '@/lib/prisma';
import CourseCard from '@/components/CourseCard';
import Reveal from '@/components/Reveal';
import Rating from '@/components/Rating';
import Avatar from '@/components/Avatar';
import HeroSearch from '@/components/HeroSearch';
import { averageRating, formatNumber } from '@/lib/utils';
import {
  GlobeIcon,
  BookIcon,
  AwardIcon,
  SparkIcon,
  UsersIcon,
  DeviceIcon,
  CheckIcon,
  ChevronRight,
  StarIcon,
  InfoIcon,
  ArrowRightIcon,
} from '@/components/Icons';

export const metadata: Metadata = {
  title: 'Baro Academy — Learn Today. Build Your Future.',
  description:
    'Practical online courses in web development, design, digital marketing, English and business — taught in Somali and English. Enroll free, learn at your own pace, earn a certificate.',
  alternates: { canonical: '/' },
};

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { t, locale } = await getI18n();

  const [featured, latest, categories, stats, instructors, testimonials] = await Promise.all([
    getFeaturedCourses(6),
    getLatestCourses(4),
    getCategoriesWithCounts(),
    getPlatformStats(),
    getInstructors(),
    prisma.review.findMany({
      where: { approved: true, rating: { gte: 4 } },
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: {
        user: { select: { name: true, avatarUrl: true, country: true } },
        course: { select: { title: true, slug: true } },
      },
    }),
  ]);

  const whyItems = [
    { icon: <GlobeIcon />, title: t.home.why1Title, body: t.home.why1Body },
    { icon: <SparkIcon />, title: t.home.why2Title, body: t.home.why2Body },
    { icon: <AwardIcon />, title: t.home.why3Title, body: t.home.why3Body },
    { icon: <BookIcon />, title: t.home.why4Title, body: t.home.why4Body },
    { icon: <UsersIcon />, title: t.home.why5Title, body: t.home.why5Body },
    { icon: <DeviceIcon />, title: t.home.why6Title, body: t.home.why6Body },
  ];

  return (
    <>
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden">
        <div className="container-page grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-up">
            <span className="badge border border-brand-100 bg-brand-50 text-brand-700">
              <SparkIcon width={14} height={14} />
              {t.home.badge}
            </span>
            <h1 className="mt-5 text-balance font-display text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl">
              {t.home.heroTitle}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">
              {t.home.heroSubtitle}
            </p>

            <div className="mt-8">
              <HeroSearch
                placeholder={t.home.searchPlaceholder}
                cta={t.home.searchButton}
                popularLabel={t.home.popularSearches}
                suggestions={['Web Development', 'Graphic Design', 'Digital Marketing', 'English']}
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ink-600">
              <span className="inline-flex items-center gap-2">
                <CheckIcon width={16} height={16} className="text-emerald-600" />
                {t.home.why3Title}
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckIcon width={16} height={16} className="text-emerald-600" />
                {t.course.includeAccess}
              </span>
            </div>
          </div>

          <div className="relative w-full animate-fade-in">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-white shadow-lift">
              <Image
                src="/hero-learning.svg"
                alt="A student following a Baro Academy lesson, with progress and certificate cards"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            <div className="absolute -bottom-6 start-4 w-56 rounded-2xl border border-ink-100 bg-white p-4 shadow-lift sm:start-[-1.5rem]">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                  <AwardIcon width={18} height={18} />
                </span>
                <div>
                  <p className="text-lg font-bold leading-none text-ink-900">
                    {formatNumber(stats.certificates, locale)}
                  </p>
                  <p className="text-xs text-ink-500">{t.home.statCertificates}</p>
                </div>
              </div>
            </div>

            <div className="absolute -top-4 end-2 hidden w-48 rounded-2xl border border-ink-100 bg-white p-4 shadow-lift sm:block">
              <div className="flex items-center gap-1 text-accent-500">
                {[1, 2, 3, 4, 5].map((star) => (
                  <StarIcon key={star} width={14} height={14} />
                ))}
              </div>
              <p className="mt-1.5 text-xs text-ink-600">
                {formatNumber(stats.students, locale)} {t.home.statStudents.toLowerCase()}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured courses */}
      <section className="section">
        <div className="container-page">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="section-title">{t.home.featuredTitle}</h2>
              <p className="section-subtitle">{t.home.featuredSubtitle}</p>
            </div>
            <Link href="/courses" className="btn-secondary btn-sm px-4 py-2.5">
              {t.common.viewAll}
              <ChevronRight width={16} height={16} className="rtl:rotate-180" />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((course, index) => (
              <Reveal key={course.id} delay={index * 60} as="div" className="h-full">
                <CourseCard course={course} t={t} locale={locale} priority={index < 3} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section bg-ink-50/60">
        <div className="container-page">
          <Reveal className="text-center">
            <h2 className="section-title">{t.home.categoriesTitle}</h2>
            <p className="section-subtitle mx-auto text-center">{t.home.categoriesSubtitle}</p>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category, index) => {
              const name =
                locale === 'so' ? category.nameSo : locale === 'ar' ? category.nameAr : category.name;
              return (
                <Reveal key={category.id} delay={index * 50}>
                  <Link
                    href={`/courses?category=${category.slug}`}
                    className="card-hover group flex h-full flex-col rounded-2xl border border-ink-100 bg-white p-6 shadow-card"
                  >
                    <span
                      className="icon-hover grid h-12 w-12 place-items-center rounded-xl text-white"
                      style={{ backgroundColor: category.color }}
                    >
                      <BookIcon width={22} height={22} />
                    </span>
                    <h3 className="mt-4 text-base font-bold text-ink-900 transition-colors duration-200 group-hover:text-brand-700">
                      {name}
                    </h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm text-ink-500">
                      {category.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600">
                      {category._count.courses} {t.common.courses}
                      <ChevronRight
                        width={15}
                        height={15}
                        aria-hidden="true"
                        className="transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                      />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="section">
        <div className="container-page">
          <Reveal className="text-center">
            <h2 className="section-title">{t.home.whyTitle}</h2>
            <p className="section-subtitle mx-auto text-center">{t.home.whySubtitle}</p>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {whyItems.map((item, index) => (
              <Reveal key={item.title} delay={index * 50}>
                <div className="h-full rounded-2xl border border-ink-100 bg-white p-6 shadow-card transition duration-300 hover:border-brand-200 hover:shadow-lift">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    {item.icon}
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="section bg-brand-700 py-14 text-white sm:py-16">
        <div className="container-page">
          <Reveal className="text-center">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">{t.home.statsTitle}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-brand-100">{t.home.statsSubtitle}</p>
            <p className="badge mx-auto mt-4 w-fit bg-white/15 text-white">
              <InfoIcon width={13} height={13} />
              {t.home.demoBadge}
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { value: stats.students, label: t.home.statStudents },
              { value: stats.courses, label: t.home.statCourses },
              { value: stats.instructors, label: t.home.statInstructors },
              { value: stats.certificates, label: t.home.statCertificates },
            ].map((stat, index) => (
              <Reveal key={stat.label} delay={index * 60}>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-6 text-center backdrop-blur">
                  <p className="font-display text-3xl font-extrabold sm:text-4xl">
                    {formatNumber(stat.value, locale)}
                  </p>
                  <p className="mt-1.5 text-sm text-brand-100">{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-brand-200">
            {t.home.demoStatsNote}
          </p>
        </div>
      </section>

      {/* Instructors */}
      <section className="section">
        <div className="container-page">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="section-title">{t.home.instructorsTitle}</h2>
              <p className="section-subtitle">{t.home.instructorsSubtitle}</p>
            </div>
            <Link href="/instructors" className="btn-secondary btn-sm px-4 py-2.5">
              {t.common.viewAll}
              <ChevronRight width={16} height={16} className="rtl:rotate-180" />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {instructors.slice(0, 4).map((instructor, index) => {
              const ratings = instructor.courses.flatMap((course) =>
                course.reviews.map((review) => review.rating),
              );
              const studentCount = instructor.courses.reduce(
                (sum, course) => sum + course._count.enrollments,
                0,
              );
              return (
                <Reveal key={instructor.id} delay={index * 60}>
                  <Link
                    href={`/instructors/${instructor.slug}`}
                    className="card-hover group flex h-full flex-col items-center rounded-2xl border border-ink-100 bg-white p-6 text-center shadow-card"
                  >
                    <Avatar
                      name={instructor.user.name}
                      src={instructor.user.avatarUrl}
                      size={80}
                      className="ring-4 ring-brand-50"
                    />
                    <h3 className="mt-4 text-base font-bold group-hover:text-brand-700">
                      {instructor.user.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-500">{instructor.headline}</p>
                    <div className="mt-3">
                      <Rating value={averageRating(ratings)} count={ratings.length} />
                    </div>
                    <p className="mt-2 text-xs text-ink-400">
                      {formatNumber(studentCount, locale)} {t.common.students} ·{' '}
                      {instructor.courses.length} {t.common.courses}
                    </p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="section bg-ink-50/60">
          <div className="container-page">
            <Reveal className="text-center">
              <h2 className="section-title">{t.home.testimonialsTitle}</h2>
              <p className="section-subtitle mx-auto text-center">{t.home.testimonialsSubtitle}</p>
              <p className="badge mx-auto mt-4 w-fit bg-ink-100 text-ink-600">
                <InfoIcon width={13} height={13} />
                {t.home.demoTestimonialsNote}
              </p>
            </Reveal>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((review, index) => (
                <Reveal key={review.id} delay={index * 50}>
                  <figure className="flex h-full flex-col rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
                    <Rating value={review.rating} />
                    {review.title && (
                      <figcaption className="mt-3 font-semibold text-ink-900">{review.title}</figcaption>
                    )}
                    <blockquote className="mt-2 flex-1 text-sm leading-relaxed text-ink-600">
                      “{review.body}”
                    </blockquote>
                    <div className="mt-5 flex min-w-0 items-center gap-3 border-t border-ink-100 pt-4">
                      <Avatar name={review.user.name} src={review.user.avatarUrl} size={38} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink-900">{review.user.name}</p>
                        <Link
                          href={`/courses/${review.course.slug}`}
                          className="block truncate text-xs text-ink-500 hover:text-brand-700"
                        >
                          {review.course.title}
                        </Link>
                      </div>
                    </div>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest courses */}
      <section className="section">
        <div className="container-page">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="section-title">{t.home.latestTitle}</h2>
              <p className="section-subtitle">{t.home.latestSubtitle}</p>
            </div>
            <Link href="/courses?sort=newest" className="btn-secondary btn-sm px-4 py-2.5">
              {t.common.viewAll}
              <ChevronRight width={16} height={16} className="rtl:rotate-180" />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {latest.map((course, index) => (
              <Reveal key={course.id} delay={index * 50} className="h-full">
                <CourseCard course={course} t={t} locale={locale} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How learning works */}
      <section className="section border-t border-ink-100 bg-ink-50/60">
        <div className="container-page">
          <Reveal className="text-center">
            <h2 className="section-title">{t.home.howTitle}</h2>
            <p className="section-subtitle mx-auto text-center">{t.home.howSubtitle}</p>
          </Reveal>

          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: t.home.how1Title, body: t.home.how1Body },
              { title: t.home.how2Title, body: t.home.how2Body },
              { title: t.home.how3Title, body: t.home.how3Body },
              { title: t.home.how4Title, body: t.home.how4Body },
            ].map((step, index) => (
              <Reveal key={step.title} delay={index * 60} as="li" className="h-full list-none">
                <div className="relative h-full rounded-2xl border border-ink-100 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 font-display text-base font-bold text-white">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-base font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{step.body}</p>
                  {index < 3 && (
                    <ArrowRightIcon
                      width={18}
                      height={18}
                      aria-hidden="true"
                      className="absolute -end-3 top-1/2 hidden -translate-y-1/2 text-ink-300 rtl:rotate-180 lg:block"
                    />
                  )}
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-16 sm:pb-20">
        <div className="container-page">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-ink-900 px-6 py-14 text-center text-white sm:px-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  background:
                    'radial-gradient(30rem 18rem at 20% 0%, rgba(51,102,245,.55), transparent 60%), radial-gradient(26rem 16rem at 85% 100%, rgba(255,125,10,.4), transparent 60%)',
                }}
              />
              <div className="relative">
                <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{t.home.ctaTitle}</h2>
                <p className="mx-auto mt-4 max-w-2xl text-ink-200">{t.home.ctaBody}</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Link href="/register" className="btn-accent px-7 py-3.5">
                    {t.home.ctaButton}
                  </Link>
                  <Link
                    href="/contact"
                    className="btn border border-white/25 bg-white/10 px-7 py-3.5 text-white hover:bg-white/20"
                  >
                    {t.home.ctaSecondary}
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
