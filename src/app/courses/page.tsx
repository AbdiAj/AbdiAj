import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getI18n, format } from '@/i18n';
import { listCourses, getCategoriesWithCounts } from '@/lib/queries';
import CourseCard from '@/components/CourseCard';
import CourseFilters from '@/components/CourseFilters';
import Reveal from '@/components/Reveal';
import { BookIcon } from '@/components/Icons';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'All courses',
  description:
    'Browse every Baro Academy course: web development, graphic design, digital marketing, English, computer skills, business and programming. Filter by category, level and price.',
  alternates: { canonical: '/courses' },
  openGraph: {
    title: 'All courses | Baro Academy',
    description: 'Practical online courses taught in Somali and English.',
    url: '/courses',
  },
};

export const dynamic = 'force-dynamic';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CoursesPage({ searchParams }: { searchParams: SearchParams }) {
  const { t, locale } = await getI18n();
  const params = await searchParams;

  const filters = {
    q: single(params.q),
    category: single(params.category),
    level: single(params.level),
    price: single(params.price),
    sort: single(params.sort),
  };

  const [courses, categories] = await Promise.all([
    listCourses(filters),
    getCategoriesWithCounts(),
  ]);

  return (
    <>
      <section className="gradient-hero border-b border-ink-100">
        <div className="container-page py-12 sm:py-16">
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl lg:text-5xl">
            {t.courses.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ink-600 sm:text-lg">{t.courses.subtitle}</p>
        </div>
      </section>

      <section className="container-page py-8 sm:py-10">
        <Suspense fallback={<div className="h-32 animate-pulse rounded-2xl bg-ink-50" />}>
          <CourseFilters
            categories={categories.map((category) => ({
              slug: category.slug,
              label:
                locale === 'so' ? category.nameSo : locale === 'ar' ? category.nameAr : category.name,
              count: category._count.courses,
            }))}
            strings={{
              searchPlaceholder: t.courses.searchPlaceholder,
              category: t.courses.category,
              level: t.courses.level,
              price: t.courses.price,
              sort: t.courses.sort,
              allCategories: t.courses.allCategories,
              allLevels: t.courses.allLevels,
              allPrices: t.courses.allPrices,
              freeOnly: t.courses.freeOnly,
              paidOnly: t.courses.paidOnly,
              clearFilters: t.common.clearFilters,
              filters: t.common.filters,
              search: t.common.search,
              sortNewest: t.courses.sortNewest,
              sortPopular: t.courses.sortPopular,
              sortRating: t.courses.sortRating,
              sortPriceLow: t.courses.sortPriceLow,
              sortPriceHigh: t.courses.sortPriceHigh,
              beginner: t.common.beginner,
              intermediate: t.common.intermediate,
              advanced: t.common.advanced,
            }}
          />
        </Suspense>

        <p className="mt-6 text-sm font-medium text-ink-500" role="status" aria-live="polite">
          {format(t.courses.resultCount, { count: courses.length })}
        </p>

        {courses.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-ink-200 bg-ink-50/50 p-12 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-white text-ink-400 shadow-sm">
              <BookIcon />
            </span>
            <p className="mt-4 text-base font-semibold text-ink-800">{t.common.noResults}</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">{t.courses.empty}</p>
            <Link href="/courses" className="btn-secondary mt-6">
              {t.common.clearFilters}
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course, index) => (
              <Reveal key={course.id} delay={Math.min(index, 6) * 50} className="h-full">
                <CourseCard course={course} t={t} locale={locale} priority={index < 3} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
