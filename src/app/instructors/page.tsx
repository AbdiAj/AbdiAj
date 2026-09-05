import type { Metadata } from 'next';
import Link from 'next/link';
import { getI18n } from '@/i18n';
import { getInstructors } from '@/lib/queries';
import Avatar from '@/components/Avatar';
import Rating from '@/components/Rating';
import Reveal from '@/components/Reveal';
import { formatNumber } from '@/lib/utils';
import { averageRating } from '@/lib/utils';
import { BookIcon, UsersIcon } from '@/components/Icons';

export const metadata: Metadata = {
  title: 'Our instructors',
  description:
    'Meet the Baro Academy instructors — working professionals in web development, design, digital marketing, English, IT and business who teach in Somali and English.',
  alternates: { canonical: '/instructors' },
  openGraph: { title: 'Our instructors | Baro Academy', url: '/instructors' },
};

export const dynamic = 'force-dynamic';

export default async function InstructorsPage() {
  const { t, locale } = await getI18n();
  const instructors = await getInstructors();

  return (
    <>
      <section className="gradient-hero border-b border-ink-100">
        <div className="container-page py-12 text-center sm:py-16">
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl lg:text-5xl">
            {t.instructors.title}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-ink-600 sm:text-lg">
            {t.instructors.subtitle}
          </p>
        </div>
      </section>

      <section className="container-page section">
        {instructors.length === 0 ? (
          <p className="text-center text-ink-500">{t.instructors.empty}</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {instructors.map((instructor, index) => {
              const ratings = instructor.courses.flatMap((course) =>
                course.reviews.map((review) => review.rating),
              );
              const students = instructor.courses.reduce(
                (sum, course) => sum + course._count.enrollments,
                0,
              );
              return (
                <Reveal key={instructor.id} delay={index * 60} className="h-full">
                  <article className="flex h-full flex-col rounded-2xl border border-ink-100 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift">
                    <div className="flex items-center gap-4">
                      <Avatar
                        name={instructor.user.name}
                        src={instructor.user.avatarUrl}
                        size={64}
                        className="ring-4 ring-brand-50"
                      />
                      <div className="min-w-0">
                        <h2 className="min-w-0 truncate text-lg font-bold">
                          <Link
                            href={`/instructors/${instructor.slug}`}
                            className="hover:text-brand-700"
                          >
                            {instructor.user.name}
                          </Link>
                        </h2>
                        <p className="text-xs text-ink-400">{instructor.user.country}</p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm font-medium text-ink-700">{instructor.headline}</p>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm text-ink-500">{instructor.bio}</p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {instructor.skills.slice(0, 4).map((skill) => (
                        <span key={skill} className="badge bg-ink-100 text-ink-700">
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-ink-100 pt-4 text-xs text-ink-500">
                      <span className="inline-flex items-center gap-1.5">
                        <BookIcon width={14} height={14} />
                        {instructor.courses.length} {t.common.courses}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <UsersIcon width={14} height={14} />
                        {formatNumber(students, locale)}
                      </span>
                      <Rating value={averageRating(ratings)} count={ratings.length} />
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
