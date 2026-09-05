import Link from 'next/link';
import { site, whatsappLink } from '@/lib/site';
import type { Dictionary } from '@/i18n';
import { MailIcon, PhoneIcon, MapPinIcon, WhatsappIcon } from './Icons';
import NewsletterForm from './NewsletterForm';

export default function Footer({ t }: { t: Dictionary }) {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-auto border-t border-ink-100 bg-ink-900 text-ink-200">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-2">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500 text-base font-bold text-white">
              B
            </span>
            <span className="text-lg font-bold text-white">
              Baro<span className="text-brand-300">Academy</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-300">{t.footer.about}</p>

          <ul className="mt-6 space-y-2.5 text-sm">
            <li className="flex min-w-0 items-center gap-2.5">
              <MailIcon width={16} height={16} className="text-brand-300" />
              <a href={`mailto:${site.email}`} className="link-quiet hover:text-white">
                {site.email}
              </a>
            </li>
            <li className="flex min-w-0 items-center gap-2.5">
              <PhoneIcon width={16} height={16} className="text-brand-300" />
              <a href={`tel:${site.phone.replace(/\s/g, '')}`} className="link-quiet hover:text-white">
                {site.phone}
              </a>
            </li>
            <li className="flex min-w-0 items-center gap-2.5">
              <WhatsappIcon width={16} height={16} className="text-brand-300" />
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="link-quiet hover:text-white">
                {t.contact.chatWhatsapp}
              </a>
            </li>
            <li className="flex min-w-0 items-start gap-2.5">
              <MapPinIcon width={16} height={16} className="mt-0.5 shrink-0 text-brand-300" />
              <span>{site.address}</span>
            </li>
          </ul>
        </div>

        <FooterColumn title={t.footer.explore}>
          <FooterLink href="/courses">{t.nav.courses}</FooterLink>
          <FooterLink href="/instructors">{t.nav.instructors}</FooterLink>
          <FooterLink href="/pricing">{t.nav.pricing}</FooterLink>
          <FooterLink href="/dashboard">{t.nav.dashboard}</FooterLink>
        </FooterColumn>

        <FooterColumn title={t.footer.company}>
          <FooterLink href="/about">{t.nav.about}</FooterLink>
          <FooterLink href="/contact">{t.nav.contact}</FooterLink>
          <FooterLink href="/register">{t.nav.register}</FooterLink>
          <FooterLink href="/login">{t.nav.login}</FooterLink>
        </FooterColumn>

        <div className="min-w-0">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
            {t.footer.newsletter}
          </h3>
          <p className="mt-3 text-sm text-ink-300">{t.footer.newsletterBody}</p>
          <NewsletterForm
            placeholder={t.footer.emailPlaceholder}
            cta={t.footer.subscribe}
            success={t.footer.subscribed}
          />
          <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-400">
            <Link href="/terms" className="link-quiet hover:text-white">
              {t.footer.terms}
            </Link>
            <Link href="/privacy" className="link-quiet hover:text-white">
              {t.footer.privacy}
            </Link>
            <Link href="/contact#faq" className="link-quiet hover:text-white">
              {t.footer.faq}
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-ink-800">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-ink-400 sm:flex-row">
          <p>
            © {year} {site.name}. {t.footer.rights}
          </p>
          <p>Mogadishu · Hargeisa · Online</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-white">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-sm">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="link-quiet text-ink-300 hover:text-white">
        {children}
      </Link>
    </li>
  );
}
