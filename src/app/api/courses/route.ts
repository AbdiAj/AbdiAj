import { NextResponse } from 'next/server';
import { listCourses } from '@/lib/queries';
import { averageRating } from '@/lib/utils';

export const dynamic = 'force-dynamic';

/**
 * Public read-only course API.
 * GET /api/courses?q=&category=&level=&price=&sort=&limit=
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limitParam = Number(searchParams.get('limit') ?? 0);
  const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 50) : undefined;

  const courses = await listCourses(
    {
      q: searchParams.get('q') ?? undefined,
      category: searchParams.get('category') ?? undefined,
      level: searchParams.get('level') ?? undefined,
      price: searchParams.get('price') ?? undefined,
      sort: searchParams.get('sort') ?? undefined,
    },
    limit,
  );

  return NextResponse.json({
    count: courses.length,
    courses: courses.map((course) => ({
      slug: course.slug,
      title: course.title,
      subtitle: course.subtitle,
      price: course.price,
      currency: 'USD',
      level: course.level,
      language: course.language,
      durationMin: course.durationMin,
      thumbnail: course.thumbnail,
      category: course.category.slug,
      instructor: course.instructor.user.name,
      lessons: course._count.lessons,
      students: course._count.enrollments,
      rating: averageRating(course.reviews.map((review) => review.rating)),
      reviews: course._count.reviews,
      url: `/courses/${course.slug}`,
    })),
  });
}
