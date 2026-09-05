import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getI18n, format } from '@/i18n';
import { getInstructorBySlug } from '@/lib/queries';
import { prisma } from '@/lib/prisma';
import Avatar from '@/components/Avatar';
import Rating from '@/components/Rating';
import CourseCard from '@/components/CourseCard';
import Reveal from '@/components/Reveal';
import { averageRating, formatNumber } from '@/lib/utils';
import { site } from '@/lib/site';

type Params = Promise<{ slug: string }>;

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const instructor = await prisma.instructor.findUnique({
    where: { slug },
    include: { user: { select: { name: true } } },
  });
  if (!instructor) return { title: 'Instructor not found' };

  return {
    title: instructor.user.name,
    description: `${instructor.headline}. ${instructor.bio.slice(0, 140)}`,
    alternates: { canonical: `/instructors/${instructor.slug}` },
    openGraph: {
      type: 'profile',
      title: `${instructor.user.name} — Baro Academy instructor`,
      description: instructor.headline,
      url: `/instructors/${instructor.slug}`,
    },
  };
}

export default async function InstructorPage({ params }: { params: Params }) {
  const { slug } = await params;
  const { t, locale } = await getI18n();
  const instructor = await getInstructorBySlug(slug);
  if (!instructor) notFound();

  const ratings = instructor.courses.flatMap((course) =>
    course.reviews.map((review) => review.rating),
  );
  const students = instructor.courses.reduce(
    (sum, course) => sum + course._count.enrollments,
    0,
  );

  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: instructor.user.name,
    jobTitle: instructor.headline,
    description: instructor.bio,
    knowsAbout: instructor.skills,
    worksFor: { '@type': 'Organization', name: site.name, url: site.url },
    url: `${site.url}/instructors/${instructor.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />

      <section className="border-b border-ink-100 bg-ink-900 text-white">
        <div className="container-page flex flex-col items-center gap-6 py-12 text-center sm:py-16 md:flex-row md:items-start md:text-start">
          <Avatar
            name={instructor.user.name}
            src={instructor.user.avatarUrl}
            size={112}
            className="shrink-0 ring-4 ring-white/15"
          />
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
              {instructor.user.name}
            </h1>
            <p className="mt-2 text-base text-brand-200">{instructor.headline}</p>
            {instructor.user.country && (
              <p className="mt-1 text-sm text-ink-400">{instructor.user.country}</p>
            )}

            <dl className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-4 md:justify-start">
              <div>
                <dt className="text-xs uppercase tracking-wide text-ink-400">
                  {t.instructors.stats.courses}
                </dt>
                <dd className="font-display text-2xl font-bold">{instructor.courses.length}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-ink-400">
                  {t.instructors.stats.students}
                </dt>
                <dd className="font-display text-2xl font-bold">
                  {formatNumber(students, locale)}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-ink-400">
                  {t.instructors.stats.rating}
                </dt>
                <dd className="mt-1">
                  <Rating value={averageRating(ratings)} count={ratings.length} size="md" />
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="container-page grid gap-10 py-12 lg:grid-cols-[1fr_320px] lg:py-16">
        <Reveal>
          <h2 className="text-2xl font-bold">{t.instructors.about}</h2>
          <div className="prose-content mt-4">
            {instructor.bio.split('\n\n').map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        </Reveal>

        <aside>
          <h2 className="text-lg font-bold">{t.instructors.skills}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {instructor.skills.map((skill) => (
              <span key={skill} className="badge bg-brand-50 text-brand-700">
                {skill}
              </span>
            ))}
          </div>
        </aside>
      </section>

      {instructor.courses.length > 0 && (
        <section className="border-t border-ink-100 bg-ink-50/60 section">
          <div className="container-page">
            <h2 className="section-title">
              {format(t.instructors.coursesBy, { name: instructor.user.name })}
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {instructor.courses.map((course, index) => (
                <Reveal key={course.id} delay={index * 50} className="h-full">
                  <CourseCard course={course} t={t} locale={locale} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
