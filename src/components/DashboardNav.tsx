'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ChartIcon, BookIcon, AwardIcon, QuizIcon, BookmarkIcon, SettingsIcon } from './Icons';

export default function DashboardNav({
  strings,
}: {
  strings: {
    overview: string;
    courses: string;
    certificates: string;
    quizzes: string;
    saved: string;
    profile: string;
  };
}) {
  const pathname = usePathname();

  const items = [
    { href: '/dashboard', label: strings.overview, icon: <ChartIcon width={18} height={18} /> },
    { href: '/dashboard/courses', label: strings.courses, icon: <BookIcon width={18} height={18} /> },
    {
      href: '/dashboard/certificates',
      label: strings.certificates,
      icon: <AwardIcon width={18} height={18} />,
    },
    { href: '/dashboard/quizzes', label: strings.quizzes, icon: <QuizIcon width={18} height={18} /> },
    { href: '/dashboard/saved', label: strings.saved, icon: <BookmarkIcon width={18} height={18} /> },
    {
      href: '/dashboard/profile',
      label: strings.profile,
      icon: <SettingsIcon width={18} height={18} />,
    },
  ];

  return (
    <nav aria-label="Dashboard" className="min-w-0 lg:sticky lg:top-24">
      <ul className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                  active
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-ink-600 hover:bg-ink-100 hover:text-brand-700',
                )}
              >
                <span className={active ? 'text-white' : 'text-ink-400'}>{item.icon}</span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
