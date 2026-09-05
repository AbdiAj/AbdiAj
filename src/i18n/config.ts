export const locales = ['so', 'en', 'ar'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'so';

export const localeNames: Record<Locale, string> = {
  so: 'Soomaali',
  en: 'English',
  ar: 'العربية',
};

export const localeFlags: Record<Locale, string> = {
  so: '🇸🇴',
  en: '🇬🇧',
  ar: '🇸🇦',
};

export const rtlLocales: Locale[] = ['ar'];

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

export function dirFor(locale: Locale): 'rtl' | 'ltr' {
  return rtlLocales.includes(locale) ? 'rtl' : 'ltr';
}

export const LOCALE_COOKIE = 'baro_locale';
