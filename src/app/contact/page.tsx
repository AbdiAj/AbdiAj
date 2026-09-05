import type { Metadata } from 'next';
import { getI18n } from '@/i18n';
import { getCurrentUser } from '@/lib/auth';
import ContactForm from '@/components/ContactForm';
import Faq from '@/components/Faq';
import Reveal from '@/components/Reveal';
import { site, whatsappLink } from '@/lib/site';
import { MailIcon, PhoneIcon, MapPinIcon, WhatsappIcon, ClockIcon } from '@/components/Icons';

export const metadata: Metadata = {
  title: 'Contact us',
  description:
    'Contact Baro Academy by email, phone or WhatsApp. We reply within one working day. Frequently asked questions about courses, payments and certificates.',
  alternates: { canonical: '/contact' },
  openGraph: { title: 'Contact Baro Academy', url: '/contact' },
};

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const { t } = await getI18n();
  const user = await getCurrentUser();

  const faqs = [
    {
      question: 'Sidee ayaan koorso ugu isdiiwaangelin karaa?',
      answer:
        'Abuur akoon bilaash ah, dooro koorsada aad rabto, ka dibna riix "Isdiiwaangeli". Koorsooyinka bilaashka ah isla markiiba way furmayaan; kuwa lacagta leh waxaad ku bixin kartaa EVC Plus, eDahab, wareejin bangi ama kaar.',
    },
    {
      question: 'Ma isticmaali karaa taleefankayga?',
      answer:
        'Haa. Madasha oo dhan waxay si buuxda ugu shaqeysaa taleefanka, tablet-ka iyo kombiyuutarka. Horumarkaagu wuu kula socdaa qalab kasta oo aad ku gasho.',
    },
    {
      question: 'Goorma ayaan shahaadada helayaa?',
      answer:
        'Marka aad dhammeyso 100% casharrada koorsada, shahaadadaadu isla markiiba way soo baxdaa. Waxay leedahay lambar gaar ah oo shaqo-bixiyuhu xaqiijin karo.',
    },
    {
      question: 'Ma jiraan koorsooyin Af-Ingiriisi ah?',
      answer:
        'Haa. Koorsooyinka qaar waxaa lagu dhigaa Af-Ingiriisi, qaarna Af-Soomaali. Bogga koorsada ayaa muujinaya luqadda, waxaadna madasha oo dhan u beddeli kartaa Soomaali, Ingiriisi ama Carabi.',
    },
    {
      question: 'What if I need help during a course?',
      answer: `Message us on WhatsApp or email ${site.supportEmail}. Support hours are Saturday to Thursday, 8:00–20:00 East Africa Time, and we answer within one working day.`,
    },
    {
      question: 'Ma bixisaan tababar shirkado ah?',
      answer:
        'Haa. Waxaan u diyaarinnaa qorshe gaar ah shirkado iyo hay’ado doonaya inay shaqaalahooda tababaraan. Noo soo dir fariin oo sheeg tirada shaqaalaha iyo xirfadaha aad rabto.',
    },
  ];

  return (
    <>
      <section className="gradient-hero border-b border-ink-100">
        <div className="container-page py-12 sm:py-16">
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl lg:text-5xl">
            {t.contact.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ink-600 sm:text-lg">{t.contact.subtitle}</p>
        </div>
      </section>

      <section className="container-page grid gap-10 py-12 lg:grid-cols-[1fr_380px] lg:py-16">
        <Reveal>
          <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
            <h2 className="text-xl font-bold">{t.contact.formTitle}</h2>
            <div className="mt-6">
              <ContactForm
                defaults={{ name: user?.name, email: user?.email }}
                strings={{
                  name: t.common.name,
                  email: t.common.email,
                  subject: t.common.subject,
                  message: t.common.message,
                  send: t.common.send,
                  loading: t.common.loading,
                  sentNote: t.contact.sentNote,
                }}
              />
            </div>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="space-y-4">
            <ContactCard
              icon={<MailIcon />}
              label={t.contact.email}
              value={site.email}
              href={`mailto:${site.email}`}
            />
            <ContactCard
              icon={<PhoneIcon />}
              label={t.contact.phone}
              value={site.phone}
              href={`tel:${site.phone.replace(/\s/g, '')}`}
            />
            <ContactCard
              icon={<WhatsappIcon />}
              label={t.contact.whatsapp}
              value={t.contact.chatWhatsapp}
              href={whatsappLink()}
              external
            />
            <ContactCard icon={<MapPinIcon />} label={t.contact.location} value={site.address} />
            <ContactCard icon={<ClockIcon />} label={t.contact.hours} value={t.contact.hoursValue} />
          </div>
        </Reveal>
      </section>

      <section id="faq" className="border-t border-ink-100 bg-ink-50/60 section scroll-mt-20">
        <div className="container-page max-w-3xl">
          <h2 className="section-title text-center">{t.contact.faqTitle}</h2>
          <div className="mt-8">
            <Faq items={faqs} />
          </div>
        </div>
      </section>
    </>
  );
}

function ContactCard({
  icon,
  label,
  value,
  href,
  external,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
  external?: boolean;
}) {
  const content = (
    <>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-xs uppercase tracking-wide text-ink-400">{label}</span>
        <span className="mt-0.5 block text-sm font-medium text-ink-800">{value}</span>
      </span>
    </>
  );

  const className =
    'flex items-start gap-3.5 rounded-2xl border border-ink-100 bg-white p-5 shadow-card transition hover:border-brand-200 hover:shadow-lift';

  if (href) {
    return (
      <a
        href={href}
        className={className}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {content}
      </a>
    );
  }
  return <div className={className}>{content}</div>;
}
