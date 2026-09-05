import type { Metadata } from 'next';
import { getI18n, format } from '@/i18n';
import { requireUser } from '@/lib/auth';
import DashboardNav from '@/components/DashboardNav';

export const metadata: Metadata = {
  title: 'My dashboard',
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser('/login?next=/dashboard');
  const { t } = await getI18n();

  return (
    <div className="bg-ink-50/50">
      <div className="container-page py-8 sm:py-10">
        <header className="mb-8">
          <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
            {format(t.dashboard.welcome, { name: user.name.split(' ')[0] })}
          </h1>
          <p className="mt-1.5 text-ink-500">{t.dashboard.subtitle}</p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <DashboardNav strings={t.dashboard.tabs} />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
