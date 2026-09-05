import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getI18n, format } from '@/i18n';
import { prisma } from '@/lib/prisma';
import { getCourseBySlug, getCourseStats, listCourses } from '@/lib/queries';
import { getSession } from '@/lib/auth';
import { enrollAction, toggleSavedCourseAction } from '@/actions/courses';
import Avatar from '@/components/Avatar';
import Rating from '@/components/Rating';
import Reveal from '@/components/Reveal';
import Curriculum from '@/components/Curriculum';
import CoursePreview from '@/components/CoursePreview';
import ReviewForm from '@/components/ReviewForm';
import CourseCard from '@/components/CourseCard';
import ProgressBar from '@/components/ProgressBar';
import {
  ClockIcon,
  UsersIcon,
  PlayIcon,
  CheckIcon,
  AwardIcon,
  DeviceIcon,
  FileIcon,
  QuizIcon,
  BookmarkIcon,
  BookmarkFilled,
  ChevronRight,
} from '@/components/Icons';
import { averageRating, formatDate, formatDuration, formatNumber, formatPrice, levelLabel } from '@/lib/utils';
import { site } from '@/lib/site';

type Params = Promise<{ slug: string }>;

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const course = await prisma.course.findFirst({
    where: { slug, published: true },
    include: { instructor: { include: { user: { select: { name: true } } } } },
  });
  if (!course) return { title: 'Course not found' };

  return {
    title: course.title,
    description: course.subtitle,
    alternates: { canonical: `/courses/${course.slug}` },
    openGraph: {
      type: 'article',
      title: course.title,
      description: course.subtitle,
      url: `/courses/${course.slug}`,
      images: [{ url: course.thumbnail, width: 570, height: 380, alt: course.title }],
    },
    twitter: { card: 'summary_large_image', title: course.title, description: course.subtitle },
  };
}

export default async function CourseDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const { t, locale } = await getI18n();
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const [stats, session] = await Promise.all([getCourseStats(course.id), getSession()]);

  const [enrollment, saved, myReview, related] = session
    ? await Promise.all([
        prisma.enrollment.findUnique({
          where: { userId_courseId: { userId: session.userId, courseId: course.id } },
        }),
        prisma.savedCourse.findUnique({
          where: { userId_courseId: { userId: session.userId, courseId: course.id } },
        }),
        prisma.review.findUnique({
          where: { userId_courseId: { userId: session.userId, courseId: course.id } },
        }),
        listCourses({ category: course.category.slug }, 4),
      ])
    : [null, null, null, await listCourses({ category: course.category.slug }, 4)];

  const completedLessonIds = session
    ? (
        await prisma.lessonProgress.findMany({
          where: { userId: session.userId, completed: true, lesson: { courseId: course.id } },
          select: { lessonId: true },
        })
      ).map((row) => row.lessonId)
    : [];

  const previewVideoUrl =
    course.promoVideoUrl ??
    course.lessons.find((lesson) => lesson.isPreview && lesson.videoUrl)?.videoUrl ??
    null;

  const categoryName =
    locale === 'so' ? course.category.nameSo : locale === 'ar' ? course.category.nameAr : course.category.name;
  const isFree = course.price === 0;
  const relatedCourses = related.filter((item) => item.slug !== course.slug).slice(0, 3);

  const courseSchema = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.description,
    provider: { '@type': 'Organization', name: site.name, sameAs: site.url },
    inLanguage: course.language,
    url: `${site.url}/courses/${course.slug}`,
    ...(stats.reviewCount > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: stats.rating,
        reviewCount: stats.reviewCount,
      },
    }),
    offers: {
      '@type': 'Offer',
      price: (course.price / 100).toFixed(2),
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      category: isFree ? 'Free' : 'Paid',
    },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'online',
      instructor: { '@type': 'Person', name: course.instructor.user.name },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }}
      />

      {/* Hero */}
      <section className="border-b border-ink-100 bg-ink-900 text-white">
        <div className="container-page grid gap-10 py-10 sm:py-14 lg:grid-cols-[1fr_380px]">
          <div>
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-ink-400">
              <Link href="/" className="hover:text-white">
                {t.nav.home}
              </Link>
              <ChevronRight width={12} height={12} className="rtl:rotate-180" />
              <Link href="/courses" className="hover:text-white">
                {t.nav.courses}
              </Link>
              <ChevronRight width={12} height={12} className="rtl:rotate-180" />
              <Link href={`/courses?category=${course.category.slug}`} className="hover:text-white">
                {categoryName}
              </Link>
            </nav>

            <h1 className="mt-4 text-balance font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-[2.75rem]">
              {course.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base text-ink-200 sm:text-lg">{course.subtitle}</p>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ink-300">
              <Rating value={stats.rating} count={stats.reviewCount} size="md" />
              <span className="inline-flex items-center gap-2">
                <UsersIcon width={16} height={16} />
                {formatNumber(stats.studentCount, locale)} {t.common.students}
              </span>
              <span className="inline-flex items-center gap-2">
                <PlayIcon width={16} height={16} />
                {course._count.lessons} {t.common.lessons}
              </span>
              <span className="inline-flex items-center gap-2">
                <ClockIcon width={16} height={16} />
                {formatDuration(course.durationMin, t)}
              </span>
              <span className="badge bg-white/10 text-white">{levelLabel(course.level, t)}</span>
              <span className="badge bg-white/10 text-white">
                {course.language === 'so' ? t.common.somali : t.common.english}
              </span>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <Avatar name={course.instructor.user.name} src={course.instructor.user.avatarUrl} size={44} />
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-400">{t.common.instructor}</p>
                <Link
                  href={`/instructors/${course.instructor.slug}`}
                  className="font-semibold text-white hover:text-brand-300"
                >
                  {course.instructor.user.name}
                </Link>
              </div>
            </div>

            <p className="mt-5 text-xs text-ink-400">
              {t.course.lastUpdated}: {formatDate(course.updatedAt, locale)}
            </p>
          </div>

          {/* Purchase card */}
          <aside className="lg:-mb-24">
            <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white text-ink-900 shadow-lift">
              {previewVideoUrl ? (
                <CoursePreview
                  src={previewVideoUrl}
                  poster={course.thumbnail}
                  title={course.title}
                  strings={{ ...t.video, previewLabel: t.course.preview }}
                />
              ) : (
                <div className="relative aspect-[16/10] bg-ink-100">
                  <Image
                    src={course.thumbnail}
                    alt={course.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 380px"
                    className="object-cover"
                  />
                </div>
              )}

              <div className="p-6">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-3xl font-extrabold">
                    {isFree ? (
                      <span className="text-emerald-600">{t.common.free}</span>
                    ) : (
                      formatPrice(course.price, locale, t.common.free)
                    )}
                  </span>
                  {course.compareAtPrice ? (
                    <span className="text-base text-ink-400 line-through">
                      {formatPrice(course.compareAtPrice, locale, t.common.free)}
                    </span>
                  ) : null}
                </div>

                {enrollment ? (
                  <div className="mt-5 space-y-3">
                    <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                      <CheckIcon width={16} height={16} className="me-1.5 inline" />
                      {t.course.alreadyEnrolled}
                    </div>
                    <ProgressBar
                      value={enrollment.progressPct}
                      showLabel
                      label={t.player.courseProgress}
                    />
                    <Link href={`/learn/${course.slug}`} className="btn-primary w-full">
                      {enrollment.progressPct > 0 ? t.course.continueLearning : t.common.start}
                    </Link>
                  </div>
                ) : (
                  <form action={enrollAction} className="mt-5">
                    <input type="hidden" name="slug" value={course.slug} />
                    <button type="submit" className="btn-primary w-full">
                      {isFree ? t.course.enrollFree : t.course.enrollNow}
                    </button>
                  </form>
                )}

                <form action={toggleSavedCourseAction} className="mt-3">
                  <input type="hidden" name="slug" value={course.slug} />
                  <button type="submit" className="btn-secondary w-full">
                    {saved ? (
                      <>
                        <BookmarkFilled width={16} height={16} className="text-brand-600" />
                        {t.course.saved}
                      </>
                    ) : (
                      <>
                        <BookmarkIcon width={16} height={16} />
                        {t.course.save}
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-6 border-t border-ink-100 pt-5">
                  <p className="mb-3 text-sm font-semibold">{t.course.includes}</p>
                  <ul className="space-y-2.5 text-sm text-ink-600">
                    <Include icon={<PlayIcon width={15} height={15} />}>
                      {format(t.course.includeVideos, { count: course._count.lessons })}
                    </Include>
                    <Include icon={<ClockIcon width={15} height={15} />}>
                      {format(t.course.includeDuration, {
                        count: formatDuration(course.durationMin, t),
                      })}
                    </Include>
                    {course.quizzes.length > 0 && (
                      <Include icon={<QuizIcon width={15} height={15} />}>{t.course.includeQuiz}</Include>
                    )}
                    <Include icon={<AwardIcon width={15} height={15} />}>
                      {t.course.includeCertificate}
                    </Include>
                    <Include icon={<FileIcon width={15} height={15} />}>
                      {t.course.includeResources}
                    </Include>
                    <Include icon={<DeviceIcon width={15} height={15} />}>
                      {t.course.includeAccess}
                    </Include>
                  </ul>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[1fr_380px] lg:py-16">
        <div className="min-w-0 space-y-12">
          {/* Outcomes */}
          <Reveal as="section">
            <h2 className="text-2xl font-bold">{t.course.outcomes}</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {course.outcomes.map((outcome) => (
                <li key={outcome} className="flex items-start gap-2.5 text-sm text-ink-700">
                  <CheckIcon width={18} height={18} className="mt-0.5 shrink-0 text-emerald-600" />
                  {outcome}
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Description */}
          <Reveal as="section">
            <h2 className="text-2xl font-bold">{t.course.overview}</h2>
            <div className="prose-content mt-4">
              {course.description.split('\n\n').map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          {/* Curriculum */}
          <Reveal as="section" id="curriculum">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-2xl font-bold">{t.course.curriculum}</h2>
              <p className="text-sm text-ink-500">
                {course._count.lessons} {t.common.lessons} · {formatDuration(course.durationMin, t)}
              </p>
            </div>
            <div className="mt-5">
              <Curriculum
                courseSlug={course.slug}
                enrolled={Boolean(enrollment)}
                lessons={course.lessons.map((lesson) => ({
                  id: lesson.id,
                  title: lesson.title,
                  slug: lesson.slug,
                  durationMin: lesson.durationMin,
                  section: lesson.section,
                  isPreview: lesson.isPreview,
                  hasQuiz: Boolean(lesson.quiz),
                  completed: completedLessonIds.includes(lesson.id),
                }))}
                strings={{
                  preview: t.course.preview,
                  locked: t.course.lockedLesson,
                  minutes: t.common.minutes,
                  quiz: t.common.quiz,
                  lessons: t.common.lessons,
                }}
              />
            </div>
          </Reveal>

          {/* Requirements */}
          <Reveal as="section">
            <h2 className="text-2xl font-bold">{t.course.requirements}</h2>
            <ul className="mt-4 space-y-2.5">
              {course.requirements.map((requirement) => (
                <li key={requirement} className="flex items-start gap-2.5 text-sm text-ink-700">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                  {requirement}
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Instructor */}
          <Reveal as="section">
            <h2 className="text-2xl font-bold">{t.course.instructorTitle}</h2>
            <div className="mt-5 rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
              <div className="flex flex-wrap items-center gap-4">
                <Avatar
                  name={course.instructor.user.name}
                  src={course.instructor.user.avatarUrl}
                  size={64}
                />
                <div>
                  <Link
                    href={`/instructors/${course.instructor.slug}`}
                    className="text-lg font-bold hover:text-brand-700"
                  >
                    {course.instructor.user.name}
                  </Link>
                  <p className="text-sm text-ink-500">{course.instructor.headline}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-600">{course.instructor.bio}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {course.instructor.skills.map((skill) => (
                  <span key={skill} className="badge bg-ink-100 text-ink-700">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Reviews */}
          <Reveal as="section" id="reviews">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-2xl font-bold">{t.course.reviewsTitle}</h2>
              <Rating value={stats.rating} count={stats.reviewCount} size="md" />
            </div>

            {course.reviews.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-ink-200 bg-ink-50/50 p-6 text-sm text-ink-500">
                {t.course.noReviews}
              </p>
            ) : (
              <ul className="mt-5 space-y-4">
                {course.reviews.map((review) => (
                  <li key={review.id} className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
                    <div className="flex items-start gap-3">
                      <Avatar name={review.user.name} src={review.user.avatarUrl} size={40} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-semibold text-ink-900">{review.user.name}</p>
                          <span className="text-xs text-ink-400">
                            {formatDate(review.createdAt, locale)}
                          </span>
                        </div>
                        <Rating value={review.rating} className="mt-1" />
                        {review.title && <p className="mt-2 font-medium text-ink-800">{review.title}</p>}
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{review.body}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {enrollment && (
              <div className="mt-6">
                <ReviewForm
                  slug={course.slug}
                  existing={myReview}
                  strings={{
                    writeReview: t.course.writeReview,
                    yourRating: t.course.yourRating,
                    placeholder: t.course.reviewPlaceholder,
                    submit: t.course.submitReview,
                    titleLabel: t.common.subject,
                  }}
                />
              </div>
            )}
          </Reveal>
        </div>

        <aside className="lg:pt-8">
          {relatedCourses.length > 0 && (
            <div className="lg:sticky lg:top-24">
              <h2 className="text-lg font-bold">{t.course.relatedTitle}</h2>
              <div className="mt-4 space-y-4">
                {relatedCourses.map((item) => (
                  <Link
                    key={item.id}
                    href={`/courses/${item.slug}`}
                    className="flex gap-3 rounded-xl border border-ink-100 bg-white p-3 shadow-card transition hover:border-brand-200 hover:shadow-lift"
                  >
                    <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-ink-100">
                      <Image
                        src={item.thumbnail}
                        alt={item.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-sm font-semibold text-ink-900">
                        {item.title}
                      </span>
                      <span className="mt-1 block text-xs text-ink-500">
                        {item.price === 0
                          ? t.common.free
                          : formatPrice(item.price, locale, t.common.free)}{' '}
                        · {averageRating(item.reviews.map((r) => r.rating)).toFixed(1)} ★
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {relatedCourses.length > 0 && (
        <section className="border-t border-ink-100 bg-ink-50/60 py-14">
          <div className="container-page">
            <h2 className="text-2xl font-bold">{t.course.relatedTitle}</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedCourses.map((item) => (
                <CourseCard key={item.id} course={item} t={t} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function Include({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2.5">
      <span className="text-brand-600">{icon}</span>
      {children}
    </li>
  );
}
