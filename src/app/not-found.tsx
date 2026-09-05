import Link from 'next/link';
import { getI18n } from '@/i18n';
import { SearchIcon } from '@/components/Icons';

export default async function NotFound() {
  const { t } = await getI18n();

  return (
    <div className="gradient-hero flex min-h-[60vh] items-center">
      <div className="container-page py-16 text-center">
        <p className="font-display text-7xl font-extrabold text-brand-600 sm:text-8xl">404</p>
        <h1 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">{t.errors.notFound}</h1>
        <p className="mx-auto mt-3 max-w-md text-ink-600">{t.errors.notFoundBody}</p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            {t.errors.goHome}
          </Link>
          <Link href="/courses" className="btn-secondary">
            <SearchIcon width={16} height={16} />
            {t.home.browseCourses}
          </Link>
        </div>
      </div>
    </div>
  );
}
