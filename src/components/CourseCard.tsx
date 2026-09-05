import Image from 'next/image';
import Link from 'next/link';
import Rating from './Rating';
import Avatar from './Avatar';
import { ClockIcon, UsersIcon, PlayIcon } from './Icons';
import { averageRating, cn, formatDuration, formatNumber, formatPrice, levelLabel } from '@/lib/utils';
import type { Dictionary, Locale } from '@/i18n';
import type { CourseCardData } from '@/lib/queries';

export default function CourseCard({
  course,
  t,
  locale,
  className,
  priority = false,
}: {
  course: CourseCardData;
  t: Dictionary;
  locale: Locale;
  className?: string;
  priority?: boolean;
}) {
  const rating = averageRating(course.reviews.map((review) => review.rating));
  const isFree = course.price === 0;
  const categoryName =
    locale === 'so' ? course.category.nameSo : locale === 'ar' ? course.category.nameAr : course.category.name;

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift',
        className,
      )}
    >
      <Link href={`/courses/${course.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-ink-100">
        <Image
          src={course.thumbnail}
          alt={course.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          priority={priority}
          loading={priority ? undefined : 'lazy'}
        />
        <span
          className={cn(
            'badge absolute start-3 top-3 shadow-sm',
            isFree ? 'bg-emerald-500 text-white' : 'bg-white/95 text-ink-800',
          )}
        >
          {isFree ? t.common.free : formatPrice(course.price, locale, t.common.free)}
        </span>
        <span className="badge absolute end-3 top-3 bg-ink-900/80 text-white backdrop-blur">
          {levelLabel(course.level, t)}
        </span>
        <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white/95 text-brand-700 shadow-lift">
            <PlayIcon width={20} height={20} />
          </span>
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2">
          <span
            className="badge bg-brand-50 text-brand-700"
            style={{ backgroundColor: `${course.category.color}14`, color: course.category.color }}
          >
            {categoryName}
          </span>
          <span className="text-xs uppercase tracking-wide text-ink-400">
            {course.language === 'so' ? t.common.somali : t.common.english}
          </span>
        </div>

        <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug text-ink-900">
          <Link href={`/courses/${course.slug}`} className="transition-colors hover:text-brand-700">
            {course.title}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-ink-500">{course.subtitle}</p>

        <div className="mt-4 flex items-center gap-2">
          <Avatar
            name={course.instructor.user.name}
            src={course.instructor.user.avatarUrl}
            size={26}
          />
          <Link
            href={`/instructors/${course.instructor.slug}`}
            className="block truncate text-sm text-ink-600 transition hover:text-brand-700"
          >
            {course.instructor.user.name}
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-500">
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon width={14} height={14} />
            {formatDuration(course.durationMin, t)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <PlayIcon width={14} height={14} />
            {course._count.lessons} {t.common.lessons}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UsersIcon width={14} height={14} />
            {formatNumber(course._count.enrollments, locale)} {t.common.students}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-4">
          <Rating value={rating} count={course._count.reviews} />
          <span className="text-lg font-bold text-ink-900">
            {isFree ? (
              <span className="text-emerald-600">{t.common.free}</span>
            ) : (
              <>
                {formatPrice(course.price, locale, t.common.free)}
                {course.compareAtPrice ? (
                  <span className="ms-2 text-sm font-normal text-ink-400 line-through">
                    {formatPrice(course.compareAtPrice, locale, t.common.free)}
                  </span>
                ) : null}
              </>
            )}
          </span>
        </div>
      </div>
    </article>
  );
}
