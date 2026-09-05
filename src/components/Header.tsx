'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import LanguageSwitcher from './LanguageSwitcher';
import Avatar from './Avatar';
import { logoutAction } from '@/actions/auth';
import { cn } from '@/lib/utils';
import type { Locale } from '@/i18n/config';
import {
  MenuIcon,
  CloseIcon,
  ChevronDown,
  UserIcon,
  BookIcon,
  AwardIcon,
  SettingsIcon,
  LogoutIcon,
  ChartIcon,
} from './Icons';

export type HeaderUser = { name: string; email: string; role: string; avatarUrl: string | null };

export type HeaderStrings = {
  home: string;
  courses: string;
  instructors: string;
  pricing: string;
  about: string;
  contact: string;
  dashboard: string;
  admin: string;
  login: string;
  register: string;
  logout: string;
  myLearning: string;
  profile: string;
  certificates: string;
  language: string;
  menu: string;
  skipToContent: string;
};

export default function Header({
  user,
  locale,
  strings,
}: {
  user: HeaderUser | null;
  locale: Locale;
  strings: HeaderStrings;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const links = [
    { href: '/', label: strings.home },
    { href: '/courses', label: strings.courses },
    { href: '/instructors', label: strings.instructors },
    { href: '/pricing', label: strings.pricing },
    { href: '/about', label: strings.about },
    { href: '/contact', label: strings.contact },
  ];

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full border-b bg-white/90 backdrop-blur transition-shadow duration-300',
        scrolled ? 'border-ink-100 shadow-sm' : 'border-transparent',
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        {strings.skipToContent}
      </a>

      <div className="container-page flex h-16 items-center justify-between gap-3 lg:h-[72px]">
        <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="Baro Academy">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-base font-bold text-white shadow-sm">
            B
          </span>
          <span className="truncate text-lg font-bold tracking-tight text-ink-900">
            Baro<span className="text-brand-600">Academy</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? 'page' : undefined}
              className={cn(
                'group relative rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200',
                isActive(link.href)
                  ? 'text-brand-700'
                  : 'text-ink-600 hover:bg-ink-50 hover:text-brand-700',
              )}
            >
              {link.label}
              <span
                aria-hidden="true"
                className={cn(
                  'absolute -bottom-0.5 start-1/2 h-0.5 -translate-x-1/2 rounded-full bg-brand-600',
                  'transition-[width,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)] rtl:translate-x-1/2',
                  isActive(link.href)
                    ? 'w-[calc(100%-1.5rem)] opacity-100'
                    : 'w-0 opacity-0 group-hover:w-[calc(100%-1.5rem)] group-hover:opacity-60',
                )}
              />
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <LanguageSwitcher locale={locale} label={strings.language} />

          {user ? (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((value) => !value)}
                className="flex items-center gap-2 rounded-xl border border-ink-100 py-1.5 pe-2 ps-1.5 transition hover:border-brand-200 hover:bg-brand-50"
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
              >
                <Avatar name={user.name} src={user.avatarUrl} size={30} />
                <span className="hidden max-w-[8rem] truncate text-sm font-medium text-ink-800 sm:inline">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown width={14} height={14} className="text-ink-400" />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute end-0 z-50 mt-2 w-60 animate-fade-in overflow-hidden rounded-xl border border-ink-100 bg-white p-1.5 shadow-lift"
                >
                  <div className="border-b border-ink-100 px-3 pb-2.5 pt-2">
                    <p className="truncate text-sm font-semibold text-ink-900">{user.name}</p>
                    <p className="truncate text-xs text-ink-500">{user.email}</p>
                  </div>
                  <MenuLink href="/dashboard" icon={<ChartIcon width={16} height={16} />}>
                    {strings.dashboard}
                  </MenuLink>
                  <MenuLink href="/dashboard/courses" icon={<BookIcon width={16} height={16} />}>
                    {strings.myLearning}
                  </MenuLink>
                  <MenuLink
                    href="/dashboard/certificates"
                    icon={<AwardIcon width={16} height={16} />}
                  >
                    {strings.certificates}
                  </MenuLink>
                  <MenuLink href="/dashboard/profile" icon={<SettingsIcon width={16} height={16} />}>
                    {strings.profile}
                  </MenuLink>
                  {user.role === 'ADMIN' && (
                    <MenuLink href="/admin" icon={<UserIcon width={16} height={16} />}>
                      {strings.admin}
                    </MenuLink>
                  )}
                  <form action={logoutAction} className="border-t border-ink-100 pt-1">
                    <button
                      type="submit"
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 transition hover:bg-red-50"
                    >
                      <LogoutIcon width={16} height={16} />
                      {strings.logout}
                    </button>
                  </form>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="btn-ghost btn-sm px-3 py-2 text-sm">
                {strings.login}
              </Link>
              <Link href="/register" className="btn-primary btn-sm px-4 py-2.5 text-sm">
                {strings.register}
              </Link>
            </div>
          )}

          <button
            type="button"
            className="rounded-lg p-2 text-ink-700 transition hover:bg-ink-50 lg:hidden"
            onClick={() => setMobileOpen((value) => !value)}
            aria-label={strings.menu}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <MenuIconSwap /> : <MenuIcon width={22} height={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="animate-fade-in border-t border-ink-100 bg-white lg:hidden">
          <nav className="container-page flex flex-col gap-1 py-3" aria-label="Mobile">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? 'page' : undefined}
                className={cn(
                  'flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition duration-200',
                  isActive(link.href)
                    ? 'bg-brand-50 font-semibold text-brand-700'
                    : 'text-ink-700 hover:bg-ink-50 hover:ps-4',
                )}
              >
                {link.label}
                {isActive(link.href) && (
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-600" />
                )}
              </Link>
            ))}
            {!user && (
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-ink-100 pt-3">
                <Link href="/login" className="btn-secondary">
                  {strings.login}
                </Link>
                <Link href="/register" className="btn-primary">
                  {strings.register}
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

function MenuIconSwap() {
  return <CloseIcon width={22} height={22} />;
}

function MenuLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-700 transition hover:bg-ink-50 hover:text-brand-700"
    >
      <span className="text-ink-400">{icon}</span>
      {children}
    </Link>
  );
}
