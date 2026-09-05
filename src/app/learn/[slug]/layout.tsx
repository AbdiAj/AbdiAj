import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Lesson',
  robots: { index: false, follow: false },
};

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return <div className="bg-ink-50/40">{children}</div>;
}
