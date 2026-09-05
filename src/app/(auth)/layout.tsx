import Link from 'next/link';
import { getI18n } from '@/i18n';
import { CheckIcon } from '@/components/Icons';

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const { t } = await getI18n();

  return (
    <div className="grid min-h-[calc(100vh-72px)] lg:grid-cols-2">
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">{children}</div>
      </div>

      <aside className="relative hidden overflow-hidden bg-ink-900 lg:block">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(36rem 24rem at 20% 10%, rgba(51,102,245,.5), transparent 60%), radial-gradient(30rem 20rem at 80% 90%, rgba(255,125,10,.35), transparent 60%)',
          }}
        />
        <div className="relative flex h-full flex-col justify-center px-12 text-white">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 text-xl font-bold backdrop-blur">
            B
          </span>
          <h2 className="mt-8 font-display text-3xl font-extrabold leading-tight">
            {t.meta.tagline}
          </h2>
          <p className="mt-4 max-w-md text-ink-200">{t.home.heroSubtitle}</p>

          <ul className="mt-8 space-y-3.5">
            {[t.home.why1Title, t.home.why2Title, t.home.why3Title, t.home.why4Title].map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-ink-100">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500/20 text-emerald-300">
                  <CheckIcon width={14} height={14} />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <Link href="/courses" className="mt-10 w-fit text-sm font-semibold text-brand-200 hover:text-white">
            {t.home.browseCourses} →
          </Link>
        </div>
      </aside>
    </div>
  );
}
