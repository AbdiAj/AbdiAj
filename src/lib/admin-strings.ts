import type { Dictionary } from '@/i18n';

/** Shared label set for the admin course editor. */
export function courseFormStrings(t: Dictionary) {
  return {
    save: t.common.save,
    saving: t.common.saving,
    title: t.common.course,
    slug: 'Slug (URL)',
    subtitle: t.common.subject,
    description: t.course.overview,
    category: t.common.category,
    instructor: t.common.instructor,
    level: t.common.level,
    language: t.nav.language,
    price: `${t.common.price} (cents)`,
    compareAt: 'Compare-at price (cents)',
    thumbnail: 'Thumbnail',
    requirements: t.course.requirements,
    outcomes: t.course.outcomes,
    tags: 'Tags',
    published: 'Published',
    featured: 'Featured',
    beginner: t.common.beginner,
    intermediate: t.common.intermediate,
    advanced: t.common.advanced,
    somali: t.common.somali,
    english: t.common.english,
    arabic: t.common.arabic,
    listHint: 'One item per line.',
    priceHint: '0 = free. 2900 = $29.00',
  };
}

export const THUMBNAILS = [
  '/courses/lesson-poster.svg',
  '/courses/web-development-fundamentals.svg',
  '/courses/react-nextjs-professional.svg',
  '/courses/graphic-design-mastery.svg',
  '/courses/digital-marketing-somalia.svg',
  '/courses/english-for-work.svg',
  '/courses/computer-skills-basics.svg',
  '/courses/business-startup-somalia.svg',
  '/courses/python-programming.svg',
  '/courses/social-media-content.svg',
  '/courses/excel-for-business.svg',
  '/courses/html-css-complete.svg',
  '/courses/javascript-from-zero.svg',
  '/courses/backend-development-node.svg',
  '/courses/programming-fundamentals.svg',
  '/courses/ui-ux-design-essentials.svg',
  '/courses/seo-fundamentals.svg',
];
