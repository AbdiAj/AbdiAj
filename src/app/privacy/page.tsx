import type { Metadata } from 'next';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'How Baro Academy collects, uses and protects your personal data.',
  alternates: { canonical: '/privacy' },
};

const sections = [
  {
    title: 'What we collect',
    body: 'Your name and email address when you register; your phone number, country and biography if you choose to add them; your course enrollments, lesson progress, quiz attempts, notes and certificates; and payment records (reference, amount, status and provider). We never store full card numbers — card details are handled by the payment provider.',
  },
  {
    title: 'Why we use it',
    body: 'To give you access to your courses, save your progress, issue certificates, process payments, answer your support questions and improve the platform. We also produce anonymous, aggregated statistics such as the number of active students.',
  },
  {
    title: 'Cookies',
    body: 'We use two cookies. A session cookie keeps you signed in — it is httpOnly and signed. A language cookie remembers whether you chose Somali, English or Arabic. We do not use advertising trackers.',
  },
  {
    title: 'Sharing',
    body: 'We do not sell your data. We share only what is necessary with our payment providers to process a transaction, and with our hosting and database providers to run the service. Instructors can see aggregate enrollment numbers for their own courses, and any review you publish.',
  },
  {
    title: 'What is public',
    body: 'Your name and your reviews are visible on course pages. A certificate page shows your name, the course and the certificate ID so employers can verify it. Nothing else is public.',
  },
  {
    title: 'Your rights',
    body: 'You can view and update your details on your profile page, ask for a copy of your data, or ask us to delete your account. Deleting your account removes your enrollments, progress, notes and reviews. Payment records are kept where required by law.',
  },
  {
    title: 'Security',
    body: 'Passwords are hashed with bcrypt and never stored in readable form. Traffic is encrypted with HTTPS. Access to the production database is limited to the operations team.',
  },
  {
    title: 'Contact',
    body: `Questions or requests about your data: ${site.email}, ${site.phone}, ${site.address}.`,
  },
];

export default function PrivacyPage() {
  return (
    <div className="container-page max-w-3xl py-12 sm:py-16">
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Privacy policy</h1>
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
