import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import CourseForm from '@/components/CourseForm';
import ConfirmSubmit from '@/components/ConfirmSubmit';
import { AdminCard, AdminTable } from '@/components/AdminTable';
import { courseFormStrings, THUMBNAILS } from '@/lib/admin-strings';
import { deleteLessonAction, deleteQuizAction } from '@/actions/admin';
import { ChevronLeft, PlusIcon, EditIcon, CheckIcon } from '@/components/Icons';

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ saved?: string; deleted?: string; error?: string }>;

export const dynamic = 'force-dynamic';

export default async function EditCoursePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const { saved, deleted, error } = await searchParams;
  const { t } = await getI18n();

  const [course, categories, instructors] = await Promise.all([
    prisma.course.findUnique({
      where: { id },
      include: {
        lessons: { orderBy: { position: 'asc' }, include: { quiz: { select: { id: true } } } },
        quizzes: { include: { _count: { select: { questions: true } } } },
      },
    }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.instructor.findMany({ include: { user: { select: { name: true } } } }),
  ]);

  if (!course) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-brand-700"
        >
          <ChevronLeft width={16} height={16} className="rtl:rotate-180" />
          {t.admin.nav.courses}
        </Link>
        <Link href={`/courses/${course.slug}`} className="btn-secondary btn-sm">
          {t.course.goToCourse}
        </Link>
      </div>

      {saved && (
        <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          <CheckIcon width={16} height={16} />
          {t.admin.updated}
        </p>
      )}
      {deleted && (
        <p className="rounded-xl bg-ink-100 px-4 py-3 text-sm text-ink-700" role="status">
          {t.admin.deleted}
        </p>
      )}
      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {t.errors.generic}
        </p>
      )}

      <AdminCard title={t.admin.editCourse}>
        <div className="p-5 sm:p-6">
          <CourseForm
            course={{
              id: course.id,
              title: course.title,
              slug: course.slug,
              subtitle: course.subtitle,
              description: course.description,
              categoryId: course.categoryId,
              instructorId: course.instructorId,
              level: course.level,
              language: course.language,
              price: course.price,
              compareAtPrice: course.compareAtPrice,
              thumbnail: course.thumbnail,
              requirements: course.requirements,
              outcomes: course.outcomes,
              tags: course.tags,
              published: course.published,
              featured: course.featured,
            }}
            categories={categories.map((category) => ({ id: category.id, name: category.name }))}
            instructors={instructors.map((instructor) => ({
              id: instructor.id,
              name: instructor.user.name,
            }))}
            thumbnails={THUMBNAILS}
            strings={courseFormStrings(t)}
          />
        </div>
      </AdminCard>

      <AdminCard
        title={`${t.admin.nav.lessons} (${course.lessons.length})`}
        action={
          <Link href={`/admin/courses/${course.id}/lessons/new`} className="btn-primary btn-sm">
            <PlusIcon width={15} height={15} />
            {t.admin.newLesson}
          </Link>
        }
      >
        <AdminTable
          headers={['#', t.common.course, 'Section', t.common.duration, t.common.actions]}
          empty={t.common.noResults}
        >
          {course.lessons.map((lesson) => (
            <tr key={lesson.id} className="transition hover:bg-ink-50/60">
              <td className="px-5 py-3.5 tabular-nums text-ink-400">{lesson.position}</td>
              <td className="px-5 py-3.5">
                <p className="font-medium text-ink-900">{lesson.title}</p>
                <p className="text-xs text-ink-400">
                  {lesson.slug}
                  {lesson.isPreview && ` · ${t.course.preview}`}
                  {lesson.quiz && ` · ${t.common.quiz}`}
                </p>
              </td>
              <td className="px-5 py-3.5 text-ink-600">{lesson.section}</td>
              <td className="px-5 py-3.5 text-ink-600">
                {lesson.durationMin} {t.common.minutes}
              </td>
              <td className="px-5 py-3.5">
                <div className="flex items-center justify-end gap-2">
                  <Link
                    href={`/admin/courses/${course.id}/lessons/${lesson.id}`}
                    className="rounded-lg p-2 text-ink-500 transition hover:bg-brand-50 hover:text-brand-700"
                    aria-label={`${t.common.edit} ${lesson.title}`}
                  >
                    <EditIcon width={16} height={16} />
                  </Link>
                  <form action={deleteLessonAction}>
                    <input type="hidden" name="id" value={lesson.id} />
                    <input type="hidden" name="courseId" value={course.id} />
                    <ConfirmSubmit message={t.admin.confirmDelete} label={t.common.delete} />
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      </AdminCard>

      <AdminCard
        title={`${t.admin.nav.quizzes} (${course.quizzes.length})`}
        action={
          <Link href={`/admin/courses/${course.id}/quizzes/new`} className="btn-primary btn-sm">
            <PlusIcon width={15} height={15} />
            {t.admin.newQuiz}
          </Link>
        }
      >
        <AdminTable
          headers={[t.common.quiz, 'Questions', 'Pass %', t.common.actions]}
          empty={t.common.noResults}
        >
          {course.quizzes.map((quiz) => (
            <tr key={quiz.id} className="transition hover:bg-ink-50/60">
              <td className="px-5 py-3.5 font-medium text-ink-900">{quiz.title}</td>
              <td className="px-5 py-3.5 tabular-nums text-ink-700">{quiz._count.questions}</td>
              <td className="px-5 py-3.5 tabular-nums text-ink-700">{quiz.passingScore}%</td>
              <td className="px-5 py-3.5">
                <div className="flex items-center justify-end gap-2">
                  <Link
                    href={`/admin/courses/${course.id}/quizzes/${quiz.id}`}
                    className="rounded-lg p-2 text-ink-500 transition hover:bg-brand-50 hover:text-brand-700"
                    aria-label={`${t.common.edit} ${quiz.title}`}
                  >
                    <EditIcon width={16} height={16} />
                  </Link>
                  <form action={deleteQuizAction}>
                    <input type="hidden" name="id" value={quiz.id} />
                    <input type="hidden" name="courseId" value={course.id} />
                    <ConfirmSubmit message={t.admin.confirmDelete} label={t.common.delete} />
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      </AdminCard>
    </div>
  );
}
