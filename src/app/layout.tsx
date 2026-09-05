import type { Metadata, Viewport } from 'next';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getI18n, dirFor } from '@/i18n';
import { getCurrentUser } from '@/lib/auth';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'Baro Academy — Learn Today. Build Your Future.',
    template: '%s | Baro Academy',
  },
  description:
    'Baro Academy is a modern online learning platform with practical courses in web development, graphic design, digital marketing, English, business and computer skills — taught in Somali and English.',
  keywords: [
    'Baro Academy',
    'online courses Somalia',
    'waxbarasho online',
    'koorsooyin Soomaali',
    'learn web development Somali',
    'digital marketing course',
    'English course Somalia',
  ],
  authors: [{ name: 'Baro Academy' }],
  creator: 'Baro Academy',
  alternates: {
    canonical: '/',
    languages: { so: '/', en: '/', ar: '/' },
  },
  openGraph: {
    type: 'website',
    siteName: site.name,
    title: 'Baro Academy — Learn Today. Build Your Future.',
    description:
      'Practical, job-ready online courses taught in Somali and English. Enroll, learn at your own pace and earn a verifiable certificate.',
    url: site.url,
    locale: 'so_SO',
    alternateLocale: ['en_US', 'ar_SA'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Baro Academy — Learn Today. Build Your Future.',
    description: 'Practical online courses taught in Somali and English.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  icons: { icon: '/favicon.svg', apple: '/favicon.svg' },
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  themeColor: '#1f47e0',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getI18n();
  const user = await getCurrentUser();

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: site.name,
    url: site.url,
    email: site.email,
    telephone: site.phone,
    description: t.meta.description,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Makka Al-Mukarama Road, Hodan District',
      addressLocality: 'Mogadishu',
      addressCountry: 'SO',
    },
    sameAs: Object.values(site.social),
  };

  return (
    <html lang={locale} dir={dirFor(locale)}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/*
          The App Router applies this once for every route, so the Pages-Router-only
          warning about per-page fonts does not apply. Every family also declares a
          system fallback in globals.css, so the UI stays correct if the CDN is blocked.
        */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&family=Noto+Naskh+Arabic:wght@400;600;700&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <Header
          locale={locale}
          user={
            user
              ? { name: user.name, email: user.email, role: user.role, avatarUrl: user.avatarUrl }
              : null
          }
          strings={t.nav}
        />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer t={t} />
      </body>
    </html>
  );
}
