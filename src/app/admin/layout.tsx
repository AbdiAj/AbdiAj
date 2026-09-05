import type { Metadata } from 'next';
import { getI18n } from '@/i18n';
import { requireAdmin } from '@/lib/auth';
import AdminNav from '@/components/AdminNav';

export const metadata: Metadata = {
  title: 'Admin dashboard',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const { t } = await getI18n();

  return (
    <div className="bg-ink-50/50">
      <div className="container-page py-8 sm:py-10">
        <header className="mb-8">
          <h1 className="font-display text-2xl font-extrabold sm:text-3xl">{t.admin.title}</h1>
          <p className="mt-1.5 text-ink-500">{t.admin.subtitle}</p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <AdminNav strings={t.admin.nav} />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
