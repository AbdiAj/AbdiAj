import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getI18n } from '@/i18n';
import { prisma } from '@/lib/prisma';
import { saveLessonAction } from '@/actions/admin';
import { AdminCard } from '@/components/AdminTable';
import { ChevronLeft } from '@/components/Icons';

type Params = Promise<{ id: string; lessonId: string }>;

export const dynamic = 'force-dynamic';

export default async function LessonEditorPage({ params }: { params: Params }) {
  const { id, lessonId } = await params;
  const { t } = await getI18n();

  const course = await prisma.course.findUnique({
    where: { id },
    include: { lessons: { orderBy: { position: 'asc' }, select: { section: true, position: true } } },
  });
  if (!course) notFound();

  const lesson =
    lessonId === 'new' ? null : await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (lessonId !== 'new' && !lesson) notFound();

  const sections = [...new Set(course.lessons.map((item) => item.section))];
  const nextPosition = course.lessons.length + 1;

  return (
    <div className="space-y-4">
      <Link
        href={`/admin/courses/${course.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-brand-700"
      >
        <ChevronLeft width={16} height={16} className="rtl:rotate-180" />
        {course.title}
      </Link>

      <AdminCard title={lesson ? t.admin.editLesson : t.admin.newLesson}>
        <form action={saveLessonAction} className="space-y-4 p-5 sm:p-6">
          <input type="hidden" name="courseId" value={course.id} />
          {lesson && <input type="hidden" name="id" value={lesson.id} />}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="title" className="label">
                {t.common.course} — {t.admin.nav.lessons}
              </label>
              <input
                id="title"
                name="title"
                required
                minLength={3}
                defaultValue={lesson?.title}
                className="input"
              />
            </div>

            <div>
              <label htmlFor="section" className="label">
                Section
              </label>
              <input
                id="section"
                name="section"
                list="sections"
                defaultValue={lesson?.section ?? sections[0] ?? 'Introduction'}
                className="input"
              />
              <datalist id="sections">
                {sections.map((section) => (
                  <option key={section} value={section} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="position" className="label">
                Position
              </label>
              <input
                id="position"
                name="position"
                type="number"
                min={1}
                defaultValue={lesson?.position ?? nextPosition}
                className="input"
              />
            </div>

            <div>
              <label htmlFor="durationMin" className="label">
                {t.common.duration} ({t.common.minutes})
              </label>
              <input
                id="durationMin"
                name="durationMin"
                type="number"
                min={1}
                max={600}
                defaultValue={lesson?.durationMin ?? 10}
                className="input"
              />
            </div>

            <div>
              <label htmlFor="videoUrl" className="label">
                Video URL
              </label>
              <input
                id="videoUrl"
                name="videoUrl"
                type="url"
                placeholder="https://cdn.example.com/lesson.mp4"
                defaultValue={lesson?.videoUrl ?? ''}
                className="input"
              />
              <p className="mt-1 text-xs text-ink-400">
                Optional. Leave empty for a written lesson.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="content" className="label">
                {t.player.transcript}
              </label>
              <textarea
                id="content"
                name="content"
                required
                minLength={5}
                rows={14}
                defaultValue={lesson?.content ?? ''}
                className="input resize-y font-mono text-xs leading-relaxed"
              />
              <p className="mt-1 text-xs text-ink-400">
                Markdown-style: blank line between paragraphs, - for lists, ``` for code blocks.
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="isPreview"
              defaultChecked={lesson?.isPreview ?? false}
              className="h-4 w-4 accent-brand-600"
            />
            {t.course.preview}
          </label>

          <div>
            <button type="submit" className="btn-primary">
              {t.common.save}
            </button>
          </div>
        </form>
      </AdminCard>
    </div>
  );
}
