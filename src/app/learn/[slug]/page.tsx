import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

type Params = Promise<{ slug: string }>;

export const dynamic = 'force-dynamic';

/**
 * Entry point for a course. Sends the learner to where they left off, or to the
 * course page when they are not enrolled.
 */
export default async function LearnCoursePage({ params }: { params: Params }) {
  const { slug } = await params;
  const user = await requireUser(`/login?next=${encodeURIComponent(`/learn/${slug}`)}`);

  const course = await prisma.course.findUnique({
    where: { slug },
    include: { lessons: { orderBy: { position: 'asc' }, select: { id: true, slug: true } } },
  });
  if (!course) redirect('/courses');

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: user.id, courseId: course.id } },
  });
  if (!enrollment) redirect(`/courses/${slug}`);

  const lastViewed = enrollment.lastViewedLessonId
    ? course.lessons.find((lesson) => lesson.id === enrollment.lastViewedLessonId)
    : null;

  const target = lastViewed ?? course.lessons[0];
  if (!target) redirect(`/courses/${slug}`);

  redirect(`/learn/${slug}/${target.slug}`);
}
