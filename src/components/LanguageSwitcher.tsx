'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import { usePathname } from 'next/navigation';
import { setLocaleAction } from '@/actions/auth';
import { locales, localeNames, localeFlags, type Locale } from '@/i18n/config';
import { ChevronDown, GlobeIcon } from './Icons';
import { cn } from '@/lib/utils';

export default function LanguageSwitcher({
  locale,
  label,
  className,
}: {
  locale: Locale;
  label: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  function choose(next: Locale) {
    setOpen(false);
    startTransition(async () => {
      await setLocaleAction(next, pathname);
    });
  }

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-ink-700 transition hover:bg-ink-50 hover:text-brand-700"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        disabled={pending}
      >
        <GlobeIcon width={18} height={18} />
        <span className="hidden sm:inline">{localeNames[locale]}</span>
        <ChevronDown width={14} height={14} className={cn('transition', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute end-0 z-50 mt-2 w-44 animate-fade-in overflow-hidden rounded-xl border border-ink-100 bg-white p-1 shadow-lift"
        >
          {locales.map((item) => (
            <button
              key={item}
              type="button"
              role="menuitem"
              onClick={() => choose(item)}
              className={cn(
                'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition',
                item === locale
                  ? 'bg-brand-50 font-semibold text-brand-700'
                  : 'text-ink-700 hover:bg-ink-50',
              )}
            >
              <span aria-hidden="true">{localeFlags[item]}</span>
              {localeNames[item]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
