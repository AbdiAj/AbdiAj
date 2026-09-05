import Image from 'next/image';
import Link from 'next/link';
import ProgressBar from './ProgressBar';
import { CheckIcon, PlayIcon, AwardIcon } from './Icons';
import type { Dictionary } from '@/i18n';
import { format } from '@/i18n';

export type EnrolledCourse = {
  slug: string;
  title: string;
  thumbnail: string;
  instructorName: string;
  progressPct: number;
  completedLessons: number;
  totalLessons: number;
  certificateId?: string | null;
};

export default function EnrolledCourseCard({
  course,
  t,
}: {
  course: EnrolledCourse;
  t: Dictionary;
}) {
  const complete = course.progressPct >= 100;

  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-2xl border border-ink-100 bg-white p-4 shadow-card transition hover:border-brand-200 hover:shadow-lift sm:flex-row sm:items-center">
      <Link
        href={`/learn/${course.slug}`}
        className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-ink-100 sm:h-24 sm:w-40"
      >
        <Image
          src={course.thumbnail}
          alt={course.title}
          fill
          sizes="(max-width: 640px) 100vw, 160px"
          className="object-cover"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 font-bold text-ink-900">
          <Link href={`/learn/${course.slug}`} className="hover:text-brand-700">
            {course.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-ink-500">{course.instructorName}</p>

        <div className="mt-3">
          <ProgressBar
            value={course.progressPct}
            showLabel
            label={format(t.dashboard.lessonsCompleted, {
              done: course.completedLessons,
              total: course.totalLessons,
            })}
          />
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-2 sm:w-40">
        <Link href={`/learn/${course.slug}`} className="btn-primary btn-sm w-full justify-center">
          {complete ? (
            <>
              <CheckIcon width={14} height={14} />
              {t.common.completed}
            </>
          ) : (
            <>
              <PlayIcon width={13} height={13} />
              {course.progressPct > 0 ? t.common.continue : t.common.start}
            </>
          )}
        </Link>
        {complete && course.certificateId && (
          <Link
            href={`/certificates/${course.certificateId}`}
            className="btn-secondary btn-sm w-full justify-center"
          >
            <AwardIcon width={14} height={14} />
            {t.common.certificate}
          </Link>
        )}
      </div>
    </article>
  );
}
