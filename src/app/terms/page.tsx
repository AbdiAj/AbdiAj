import type { Metadata } from 'next';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Terms of service',
  description: 'The terms that apply when you use Baro Academy.',
  alternates: { canonical: '/terms' },
};

const sections = [
  {
    title: '1. Accepting these terms',
    body: 'By creating an account or using Baro Academy you agree to these terms. If you do not agree, please do not use the platform. We may update these terms; material changes will be announced on the site and by email.',
  },
  {
    title: '2. Your account',
    body: 'You are responsible for keeping your password secure and for everything that happens under your account. Accounts are personal — do not share your login. Tell us immediately if you believe your account has been used without your permission.',
  },
  {
    title: '3. Courses and access',
    body: 'A purchased course gives you personal, non-transferable access for as long as the course remains on the platform. Subscription plans give access to the courses included in that plan for the period you have paid for. Course content may be updated or improved at any time.',
  },
  {
    title: '4. Payments and refunds',
    body: 'Prices are shown in US dollars and may be paid by card or by local mobile money. If a course does not match its description, contact us within 14 days of purchase and we will review a refund. Subscriptions can be cancelled at any time and remain active until the end of the paid period.',
  },
  {
    title: '5. Certificates',
    body: 'Certificates are issued when you complete 100% of a course. Each certificate carries a unique ID that anyone can verify on this site. Certificates confirm course completion; they are not an academic degree or a professional licence.',
  },
  {
    title: '6. Acceptable use',
    body: 'Do not copy, resell, record or redistribute course content. Do not attempt to bypass payment, disrupt the service, or upload unlawful material. We may suspend accounts that break these rules.',
  },
  {
    title: '7. Intellectual property',
    body: 'Course videos, texts, exercises and downloadable resources belong to Baro Academy or to the instructor who created them. You may use them for your own learning only.',
  },
  {
    title: '8. Availability',
    body: 'We work to keep the platform available at all times but cannot guarantee uninterrupted service. Planned maintenance is announced in advance where possible.',
  },
  {
    title: '9. Contact',
    body: `Questions about these terms: ${site.email}, ${site.phone}, ${site.address}.`,
  },
];

export default function TermsPage() {
  return (
    <div className="container-page max-w-3xl py-12 sm:py-16">
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Terms of service</h1>
      <p className="mt-3 text-ink-500">Last updated: 1 September 2026</p>

      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-lg font-bold">{section.title}</h2>
            <p className="mt-2 leading-relaxed text-ink-600">{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
