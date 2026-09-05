import { cookies, headers } from 'next/headers';
import en from './dictionaries/en';
import so from './dictionaries/so';
import ar from './dictionaries/ar';
import { defaultLocale, isLocale, LOCALE_COOKIE, type Locale } from './config';
import type { Dictionary } from './dictionaries/en';

export type { Dictionary };
export * from './config';

const dictionaries: Record<Locale, Dictionary> = { en, so, ar };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}

/** Reads the visitor's locale from the cookie, falling back to Accept-Language, then Somali. */
export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const fromCookie = cookieStore.get(LOCALE_COOKIE)?.value;
  if (isLocale(fromCookie)) return fromCookie;

  const headerList = await headers();
  const accept = headerList.get('accept-language') ?? '';
  for (const part of accept.split(',')) {
    const tag = part.split(';')[0]?.trim().slice(0, 2).toLowerCase();
    if (isLocale(tag)) return tag;
  }
  return defaultLocale;
}

export async function getI18n(): Promise<{ locale: Locale; t: Dictionary }> {
  const locale = await getLocale();
  return { locale, t: getDictionary(locale) };
}

/** Replaces {placeholders} in a translated string. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
