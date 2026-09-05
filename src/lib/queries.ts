import 'server-only';
import type { Level, Prisma } from '@prisma/client';
import { prisma } from './prisma';

export const courseCardSelect = {
  id: true,
  slug: true,
  title: true,
  subtitle: true,
  thumbnail: true,
  price: true,
  compareAtPrice: true,
  level: true,
  durationMin: true,
  language: true,
  createdAt: true,
  category: { select: { slug: true, name: true, nameSo: true, nameAr: true, color: true } },
  instructor: {
    select: { slug: true, user: { select: { name: true, avatarUrl: true } } },
  },
  _count: { select: { lessons: true, enrollments: true, reviews: true } },
  reviews: { select: { rating: true } },
} satisfies Prisma.CourseSelect;

export type CourseCardData = Prisma.CourseGetPayload<{ select: typeof courseCardSelect }>;

export type CourseFilters = {
  q?: string;
  category?: string;
  level?: string;
  price?: 'free' | 'paid' | string;
  sort?: string;
};

export function buildCourseWhere(filters: CourseFilters): Prisma.CourseWhereInput {
  const where: Prisma.CourseWhereInput = { published: true };

  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: 'insensitive' } },
      { subtitle: { contains: filters.q, mode: 'insensitive' } },
      { description: { contains: filters.q, mode: 'insensitive' } },
      { tags: { has: filters.q.toLowerCase() } },
      { instructor: { user: { name: { contains: filters.q, mode: 'insensitive' } } } },
      { category: { name: { contains: filters.q, mode: 'insensitive' } } },
    ];
  }
  if (filters.category && filters.category !== 'all') {
    where.category = { slug: filters.category };
  }
  if (filters.level && filters.level !== 'all') {
    where.level = filters.level.toUpperCase() as Level;
  }
  if (filters.price === 'free') where.price = 0;
  if (filters.price === 'paid') where.price = { gt: 0 };

  return where;
}

export function buildCourseOrder(sort?: string): Prisma.CourseOrderByWithRelationInput[] {
  switch (sort) {
    case 'popular':
      return [{ enrollments: { _count: 'desc' } }, { createdAt: 'desc' }];
    case 'rating':
      return [{ reviews: { _count: 'desc' } }, { createdAt: 'desc' }];
    case 'price-asc':
      return [{ price: 'asc' }, { createdAt: 'desc' }];
    case 'price-desc':
      return [{ price: 'desc' }, { createdAt: 'desc' }];
    default:
      return [{ createdAt: 'desc' }];
  }
}

export async function listCourses(filters: CourseFilters = {}, take?: number) {
  return prisma.course.findMany({
    where: buildCourseWhere(filters),
    orderBy: buildCourseOrder(filters.sort),
    select: courseCardSelect,
    take,
  });
}

export async function getFeaturedCourses(take = 6) {
  return prisma.course.findMany({
    where: { published: true, featured: true },
    orderBy: { createdAt: 'desc' },
    select: courseCardSelect,
    take,
  });
}

export async function getLatestCourses(take = 4) {
  return prisma.course.findMany({
    where: { published: true },
    orderBy: { createdAt: 'desc' },
    select: courseCardSelect,
    take,
  });
}

export async function getCourseBySlug(slug: string) {
  return prisma.course.findFirst({
    where: { slug, published: true },
    include: {
      category: true,
      instructor: { include: { user: { select: { name: true, avatarUrl: true, bio: true } } } },
      lessons: { orderBy: { position: 'asc' }, include: { quiz: { select: { id: true, title: true } } } },
      quizzes: { select: { id: true, title: true, lessonId: true, passingScore: true } },
      reviews: {
        where: { approved: true },
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true, avatarUrl: true } } },
      },
      _count: { select: { enrollments: true, lessons: true, reviews: true } },
    },
  });
}

export async function getCourseStats(courseId: string) {
  const [agg, count] = await Promise.all([
    prisma.review.aggregate({
      where: { courseId, approved: true },
      _avg: { rating: true },
      _count: true,
    }),
    prisma.enrollment.count({ where: { courseId } }),
  ]);
  return {
    rating: agg._avg.rating ? Math.round(agg._avg.rating * 10) / 10 : 0,
    reviewCount: agg._count,
    studentCount: count,
  };
}

export async function getPlatformStats() {
  const [students, courses, instructors, certificates, enrollments] = await Promise.all([
    prisma.user.count({ where: { role: 'STUDENT' } }),
    prisma.course.count({ where: { published: true } }),
    prisma.instructor.count(),
    prisma.certificate.count(),
    prisma.enrollment.count(),
  ]);
  return { students, courses, instructors, certificates, enrollments };
}

export async function getCategoriesWithCounts() {
  return prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { courses: true } } },
  });
}

export async function getInstructors() {
  return prisma.instructor.findMany({
    orderBy: [{ featured: 'desc' }, { createdAt: 'asc' }],
    include: {
      user: { select: { name: true, avatarUrl: true, country: true } },
      courses: {
        where: { published: true },
        select: {
          id: true,
          reviews: { select: { rating: true } },
          _count: { select: { enrollments: true } },
        },
      },
    },
  });
}

export async function getInstructorBySlug(slug: string) {
  return prisma.instructor.findUnique({
    where: { slug },
    include: {
      user: { select: { name: true, avatarUrl: true, country: true, bio: true } },
      courses: { where: { published: true }, select: courseCardSelect },
    },
  });
}

/** Lessons + the visitor's per-lesson progress, used by the player and the dashboard. */
export async function getCourseForLearner(courseSlug: string, userId: string) {
  const course = await prisma.course.findFirst({
    where: { slug: courseSlug },
    include: {
      instructor: { include: { user: { select: { name: true, avatarUrl: true } } } },
      lessons: {
        orderBy: { position: 'asc' },
        include: {
          quiz: { select: { id: true, title: true, passingScore: true } },
          progress: { where: { userId } },
          notes: { where: { userId } },
        },
      },
      category: true,
    },
  });
  if (!course) return null;

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } },
  });

  return { course, enrollment };
}

/** Recomputes the cached progress percentage on an enrollment. */
export async function recalculateProgress(userId: string, courseId: string) {
  const [totalLessons, completedLessons] = await Promise.all([
    prisma.lesson.count({ where: { courseId } }),
    prisma.lessonProgress.count({
      where: { userId, completed: true, lesson: { courseId } },
    }),
  ]);

  const progressPct = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
  const completed = progressPct >= 100 && totalLessons > 0;

  const enrollment = await prisma.enrollment.update({
    where: { userId_courseId: { userId, courseId } },
    data: {
      progressPct,
      status: completed ? 'COMPLETED' : 'ACTIVE',
      completedAt: completed ? new Date() : null,
    },
  });

  return { enrollment, totalLessons, completedLessons, progressPct };
}
