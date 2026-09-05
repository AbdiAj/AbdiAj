import type { Level } from '@prisma/client';
import type { Dictionary, Locale } from '@/i18n';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/** Prices are stored as integer cents. */
export function formatPrice(cents: number, locale: Locale = 'en', freeLabel = 'Free'): string {
  if (cents <= 0) return freeLabel;
  const intl = locale === 'ar' ? 'ar-EG' : locale === 'so' ? 'en-KE' : 'en-US';
  return new Intl.NumberFormat(intl, {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function formatNumber(value: number, locale: Locale = 'en'): string {
  const intl = locale === 'ar' ? 'ar-EG' : 'en-US';
  return new Intl.NumberFormat(intl).format(value);
}

export function formatDate(date: Date | string, locale: Locale = 'en'): string {
  const intl = locale === 'ar' ? 'ar-EG' : locale === 'so' ? 'en-GB' : 'en-US';
  return new Intl.DateTimeFormat(intl, { year: 'numeric', month: 'long', day: 'numeric' }).format(
    new Date(date),
  );
}

export function formatDuration(minutes: number, t: Dictionary): string {
  if (minutes < 60) return `${minutes} ${t.common.minutes}`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0
    ? `${hours} ${t.common.hours}`
    : `${hours} ${t.common.hours} ${rest} ${t.common.minutes}`;
}

export function levelLabel(level: Level, t: Dictionary): string {
  switch (level) {
    case 'BEGINNER':
      return t.common.beginner;
    case 'INTERMEDIATE':
      return t.common.intermediate;
    case 'ADVANCED':
      return t.common.advanced;
    default:
      return level;
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

export function averageRating(ratings: number[]): number {
  if (ratings.length === 0) return 0;
  return Math.round((ratings.reduce((sum, n) => sum + n, 0) / ratings.length) * 10) / 10;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function percent(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((done / total) * 100));
}

export function pluralUnit(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural;
}
