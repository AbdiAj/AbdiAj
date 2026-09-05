import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getI18n, format } from '@/i18n';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { recalculateProgress } from '@/lib/queries';
import { toggleLessonCompleteAction, claimCertificateAction } from '@/actions/learning';
import LessonPlayer from '@/components/LessonPlayer';
import LessonNotes from '@/components/LessonNotes';
import LessonSidebar from '@/components/LessonSidebar';
import {
  ChevronLeft,
  ChevronRight,
  CheckIcon,
  DownloadIcon,
  QuizIcon,
  AwardIcon,
  FileIcon,
} from '@/components/Icons';
import { cn } from '@/lib/utils';

type Params = Promise<{ slug: string; lesson: string }>;

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { robots: { index: false, follow: false } };

type LessonResource = { name: string; url: string; size?: string };

export default async function LessonPage({ params }: { params: Params }) {
  const { slug, lesson: lessonSlug } = await params;
  const { t } = await getI18n();
  const user = await requireUser(
    `/login?next=${encodeURIComponent(`/learn/${slug}/${lessonSlug}`)}`,
  );

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      lessons: {
        orderBy: { position: 'asc' },
        include: {
          quiz: { select: { id: true, title: true } },
          progress: { where: { userId: user.id } },
          notes: { where: { userId: user.id } },
        },
      },
      instructor: { include: { user: { select: { name: true } } } },
    },
  });
  if (!course) notFound();

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: user.id, courseId: course.id } },
  });
  if (!enrollment) redirect(`/courses/${slug}`);

  const index = course.lessons.findIndex((item) => item.slug === lessonSlug);
  if (index === -1) notFound();

  const lesson = course.lessons[index];
  const previous = course.lessons[index - 1];
  const next = course.lessons[index + 1];
  const completed = lesson.progress[0]?.completed ?? false;
  const note = lesson.notes[0]?.body ?? '';
  const resources = (lesson.resources as LessonResource[] | null) ?? [];

  // Keep "continue learning" pointing at the lesson actually being viewed.
  if (enrollment.lastViewedLessonId !== lesson.id) {
    await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: { lastViewedLessonId: lesson.id },
    });
  }

  const { progressPct } = await recalculateProgress(user.id, course.id);

  const certificate = await prisma.certificate.findUnique({
    where: { userId_courseId: { userId: user.id, courseId: course.id } },
  });

  return (
    <div className="mx-auto grid max-w-[1600px] lg:grid-cols-[340px_1fr]">
      <aside className="order-2 border-t border-ink-100 bg-white lg:sticky lg:top-[72px] lg:order-1 lg:h-[calc(100vh-72px)] lg:border-e lg:border-t-0">
        <LessonSidebar
          courseSlug={course.slug}
          courseTitle={course.title}
          currentSlug={lesson.slug}
          progressPct={progressPct}
          lessons={course.lessons.map((item) => ({
            id: item.id,
            slug: item.slug,
            title: item.title,
            section: item.section,
            durationMin: item.durationMin,
            completed: item.progress[0]?.completed ?? false,
            hasQuiz: Boolean(item.quiz),
          }))}
          strings={{
            courseContent: t.player.courseContent,
            courseProgress: t.player.courseProgress,
            minutes: t.common.minutes,
            quiz: t.common.quiz,
            backToCourse: t.player.backToCourse,
          }}
        />
      </aside>

      <div className="order-1 min-w-0 px-4 py-6 sm:px-6 lg:order-2 lg:px-10 lg:py-8">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-400">
          {format(t.player.lessonOf, { current: index + 1, total: course.lessons.length })} ·{' '}
          {lesson.section}
        </p>
        <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">{lesson.title}</h1>
        <p className="mt-1.5 text-sm text-ink-500">
          {course.instructor.user.name} · {lesson.durationMin} {t.common.minutes}
        </p>

        <div className="mt-6">
          <LessonPlayer
            lessonId={lesson.id}
            title={lesson.title}
            videoUrl={lesson.videoUrl}
            poster={course.thumbnail}
            content={lesson.content}
            durationLabel={`${lesson.durationMin} ${t.common.minutes}`}
            strings={{ ...t.video }}
          />
        </div>

        {/* Lesson actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <form action={toggleLessonCompleteAction}>
            <input type="hidden" name="lessonId" value={lesson.id} />
            <input type="hidden" name="courseSlug" value={course.slug} />
            <input type="hidden" name="lessonSlug" value={lesson.slug} />
            <button
              type="submit"
              className={cn(completed ? 'btn-secondary' : 'btn-primary')}
              aria-pressed={completed}
            >
              <CheckIcon width={16} height={16} />
              {completed ? t.player.markIncomplete : t.player.markComplete}
            </button>
          </form>

          {!completed && next && (
            <form action={toggleLessonCompleteAction}>
              <input type="hidden" name="lessonId" value={lesson.id} />
              <input type="hidden" name="courseSlug" value={course.slug} />
              <input type="hidden" name="lessonSlug" value={lesson.slug} />
              <input type="hidden" name="goNext" value="1" />
              <button type="submit" className="btn-accent">
                {t.player.markedComplete} + {t.player.nextLesson}
                <ChevronRight width={16} height={16} className="rtl:rotate-180" />
              </button>
            </form>
          )}

          {lesson.quiz && (
            <Link href={`/quiz/${lesson.quiz.id}`} className="btn-secondary">
              <QuizIcon width={16} height={16} />
              {t.player.takeQuiz}
            </Link>
          )}
        </div>

        {/* Prev / next */}
        <nav className="mt-6 flex items-center justify-between gap-3 border-y border-ink-100 py-4">
          {previous ? (
            <Link
              href={`/learn/${course.slug}/${previous.slug}`}
              className="group flex min-w-0 items-center gap-2 text-sm text-ink-600 transition hover:text-brand-700"
            >
              <ChevronLeft width={18} height={18} className="shrink-0 rtl:rotate-180" />
              <span className="min-w-0">
                <span className="block text-xs text-ink-400">{t.player.previousLesson}</span>
                <span className="block truncate font-medium">{previous.title}</span>
              </span>
            </Link>
          ) : (
            <span />
          )}

          {next ? (
            <Link
              href={`/learn/${course.slug}/${next.slug}`}
              className="group flex min-w-0 items-center gap-2 text-end text-sm text-ink-600 transition hover:text-brand-700"
            >
              <span className="min-w-0">
                <span className="block text-xs text-ink-400">{t.player.nextLesson}</span>
                <span className="block truncate font-medium">{next.title}</span>
              </span>
              <ChevronRight width={18} height={18} className="shrink-0 rtl:rotate-180" />
            </Link>
          ) : (
            <span />
          )}
        </nav>

        {/* Course finished */}
        {progressPct >= 100 && (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-500 text-white">
                <AwardIcon width={20} height={20} />
              </span>
              <div>
                <h2 className="text-lg font-bold text-emerald-900">{t.player.congratsTitle}</h2>
                <p className="mt-1 text-sm text-emerald-800">{t.player.congratsBody}</p>
                {certificate ? (
                  <Link
                    href={`/certificates/${certificate.certificateId}`}
                    className="btn-primary mt-4"
                  >
                    <AwardIcon width={16} height={16} />
                    {t.certificates.view}
                  </Link>
                ) : (
                  <form action={claimCertificateAction} className="mt-4">
                    <input type="hidden" name="courseSlug" value={course.slug} />
                    <button type="submit" className="btn-primary">
                      <AwardIcon width={16} height={16} />
                      {t.player.getCertificate}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Notes + resources */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <LessonNotes
            lessonId={lesson.id}
            defaultValue={note}
            strings={{
              title: t.player.notesTitle,
              placeholder: t.player.notesPlaceholder,
              save: t.common.save,
              saving: t.common.saving,
            }}
          />

          <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
            <h3 className="font-bold">{t.player.resourcesTitle}</h3>
            {resources.length === 0 ? (
              <p className="mt-3 text-sm text-ink-500">{t.player.noResources}</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {resources.map((resource) => (
                  <li key={resource.url}>
                    <a
                      href={resource.url}
                      download
                      className="flex items-center gap-3 rounded-xl border border-ink-100 p-3 transition hover:border-brand-200 hover:bg-brand-50"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ink-50 text-ink-500">
                        <FileIcon width={16} height={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink-800">
                          {resource.name}
                        </span>
                        {resource.size && (
                          <span className="block text-xs text-ink-400">{resource.size}</span>
                        )}
                      </span>
                      <DownloadIcon width={16} height={16} className="shrink-0 text-brand-600" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
