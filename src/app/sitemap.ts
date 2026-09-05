import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';
import { site } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, instructors, categories] = await Promise.all([
    prisma.course.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
    }),
    prisma.instructor.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.category.findMany({ select: { slug: true } }),
  ]);

  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${site.url}/courses`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${site.url}/instructors`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${site.url}/pricing`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${site.url}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${site.url}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${site.url}/register`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${site.url}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${site.url}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  return [
    ...staticRoutes,
    ...categories.map((category) => ({
      url: `${site.url}/courses?category=${category.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
    ...courses.map((course) => ({
      url: `${site.url}/courses/${course.slug}`,
      lastModified: course.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    })),
    ...instructors.map((instructor) => ({
      url: `${site.url}/instructors/${instructor.slug}`,
      lastModified: instructor.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
