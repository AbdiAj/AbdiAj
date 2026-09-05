import type { Metadata } from 'next';
import Link from 'next/link';
import { getI18n } from '@/i18n';
import { getPlatformStats, getInstructors } from '@/lib/queries';
import Reveal from '@/components/Reveal';
import Avatar from '@/components/Avatar';
import { formatNumber } from '@/lib/utils';
import { CheckIcon, SparkIcon, AwardIcon, BookIcon, GlobeIcon, UsersIcon } from '@/components/Icons';

export const metadata: Metadata = {
  title: 'About us',
  description:
    'Baro Academy exists so every young Somali can learn a practical skill in their own language, at a price they can afford. Read our mission, vision and learning approach.',
  alternates: { canonical: '/about' },
  openGraph: { title: 'About Baro Academy', url: '/about' },
};

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const { t, locale } = await getI18n();
  const [stats, instructors] = await Promise.all([getPlatformStats(), getInstructors()]);

  const approach = [
    { icon: <SparkIcon />, title: t.about.approach1Title, body: t.about.approach1Body },
    { icon: <BookIcon />, title: t.about.approach2Title, body: t.about.approach2Body },
    { icon: <UsersIcon />, title: t.about.approach3Title, body: t.about.approach3Body },
    { icon: <AwardIcon />, title: t.about.approach4Title, body: t.about.approach4Body },
  ];

  const values = [t.about.value1, t.about.value2, t.about.value3, t.about.value4];

  return (
    <>
      <section className="gradient-hero border-b border-ink-100">
        <div className="container-page py-14 sm:py-20">
          <h1 className="max-w-3xl text-balance font-display text-3xl font-extrabold sm:text-4xl lg:text-5xl">
            {t.about.title}
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink-600">{t.about.intro}</p>
        </div>
      </section>

      {/* Mission and vision */}
      <section className="container-page section">
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl border border-ink-100 bg-white p-8 shadow-card">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <GlobeIcon />
              </span>
              <h2 className="mt-4 text-2xl font-bold">{t.about.missionTitle}</h2>
              <p className="mt-3 leading-relaxed text-ink-600">{t.about.missionBody}</p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="h-full rounded-2xl border border-ink-100 bg-white p-8 shadow-card">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-50 text-accent-600">
                <SparkIcon />
              </span>
              <h2 className="mt-4 text-2xl font-bold">{t.about.visionTitle}</h2>
              <p className="mt-3 leading-relaxed text-ink-600">{t.about.visionBody}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Why we exist */}
      <section className="border-y border-ink-100 bg-ink-50/60 section">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_400px]">
          <Reveal>
            <h2 className="section-title">{t.about.whyTitle}</h2>
            <p className="mt-5 text-base leading-relaxed text-ink-600">{t.about.whyBody}</p>

            <ul className="mt-8 space-y-3">
              {values.map((value) => (
                <li key={value} className="flex items-start gap-3 text-ink-700">
                  <CheckIcon width={18} height={18} className="mt-1 shrink-0 text-emerald-600" />
                  <span className="font-medium">{value}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={100}>
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: stats.students, label: t.home.statStudents },
                { value: stats.courses, label: t.home.statCourses },
                { value: stats.instructors, label: t.home.statInstructors },
                { value: stats.certificates, label: t.home.statCertificates },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-ink-100 bg-white p-6 text-center shadow-card"
                >
                  <p className="font-display text-3xl font-extrabold text-brand-700">
                    {formatNumber(stat.value, locale)}
                  </p>
                  <p className="mt-1 text-xs text-ink-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Approach */}
      <section className="container-page section">
        <Reveal className="text-center">
          <h2 className="section-title">{t.about.approachTitle}</h2>
        </Reveal>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {approach.map((item, index) => (
            <Reveal key={item.title} delay={index * 60} className="h-full">
              <div className="h-full rounded-2xl border border-ink-100 bg-white p-6 shadow-card transition duration-300 hover:border-brand-200 hover:shadow-lift">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  {item.icon}
                </span>
                <h3 className="mt-4 text-base font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="border-t border-ink-100 bg-ink-50/60 section">
        <div className="container-page">
          <Reveal className="text-center">
            <h2 className="section-title">{t.about.teamTitle}</h2>
            <p className="section-subtitle mx-auto text-center">{t.about.teamSubtitle}</p>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {instructors.map((instructor, index) => (
              <Reveal key={instructor.id} delay={index * 50} className="h-full">
                <Link
                  href={`/instructors/${instructor.slug}`}
                  className="flex h-full items-center gap-4 rounded-2xl border border-ink-100 bg-white p-5 shadow-card transition hover:border-brand-200 hover:shadow-lift"
                >
                  <Avatar name={instructor.user.name} src={instructor.user.avatarUrl} size={56} />
                  <span className="min-w-0">
                    <span className="block truncate font-bold text-ink-900">
                      {instructor.user.name}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-sm text-ink-500">
                      {instructor.headline}
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link href="/register" className="btn-primary px-7 py-3.5">
              {t.home.ctaButton}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
