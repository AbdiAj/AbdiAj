'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  ChartIcon,
  BookIcon,
  UsersIcon,
  UserIcon,
  AwardIcon,
  CreditCardIcon,
  StarOutline,
  MailIcon,
  QuizIcon,
} from './Icons';

export default function AdminNav({
  strings,
}: {
  strings: {
    overview: string;
    courses: string;
    students: string;
    instructors: string;
    enrollments: string;
    reviews: string;
    certificates: string;
    payments: string;
    messages: string;
  };
}) {
  const pathname = usePathname();

  const items = [
    { href: '/admin', label: strings.overview, icon: <ChartIcon width={18} height={18} /> },
    { href: '/admin/courses', label: strings.courses, icon: <BookIcon width={18} height={18} /> },
    { href: '/admin/students', label: strings.students, icon: <UsersIcon width={18} height={18} /> },
    {
      href: '/admin/instructors',
      label: strings.instructors,
      icon: <UserIcon width={18} height={18} />,
    },
    {
      href: '/admin/enrollments',
      label: strings.enrollments,
      icon: <QuizIcon width={18} height={18} />,
    },
    { href: '/admin/reviews', label: strings.reviews, icon: <StarOutline width={18} height={18} /> },
    {
      href: '/admin/certificates',
      label: strings.certificates,
      icon: <AwardIcon width={18} height={18} />,
    },
    {
      href: '/admin/payments',
      label: strings.payments,
      icon: <CreditCardIcon width={18} height={18} />,
    },
    { href: '/admin/messages', label: strings.messages, icon: <MailIcon width={18} height={18} /> },
  ];

  return (
    <nav aria-label="Admin" className="min-w-0 lg:sticky lg:top-24">
      <ul className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {items.map((item) => {
          const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                  active
                    ? 'bg-ink-900 text-white shadow-sm'
                    : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900',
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
