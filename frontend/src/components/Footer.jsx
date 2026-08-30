import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowIcon, FacebookIcon, InstagramIcon, PinterestIcon, YoutubeIcon } from './Icons'
import { useConfig } from '../context/StoreProvider'
import { useI18n } from '../i18n'

export function Footer() {
  const { t } = useI18n()
  const { config } = useConfig()
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const columns = [
    {
      title: t('footer.shop'),
      links: [
        { to: '/shop', label: t('nav.allBags') },
        { to: '/shop?best_seller=true', label: t('nav.bestSellers') },
        { to: '/shop?new_arrival=true', label: t('nav.newArrivals') },
        { to: '/shop?on_sale=true', label: t('nav.sale') },
      ],
    },
    {
      title: t('footer.customerService'),
      links: [
        { to: '/contact', label: t('footer.contactUs') },
        { to: '/page/about', label: t('footer.shippingDelivery') },
        { to: '/page/about', label: t('footer.returns') },
        { to: '/contact', label: t('footer.faq') },
      ],
    },
    {
      title: t('footer.company'),
      links: [
        { to: '/page/about', label: t('footer.aboutUs') },
        { to: '/journal', label: t('nav.journal') },
        { to: '/page/about', label: t('footer.careers') },
        { to: '/contact', label: t('nav.contact') },
      ],
    },
  ]

  const socials = [
    { Icon: InstagramIcon, label: t('footer.instagram') },
    { Icon: FacebookIcon, label: t('footer.facebook') },
    { Icon: PinterestIcon, label: t('footer.pinterest') },
    { Icon: YoutubeIcon, label: t('footer.youtube') },
  ]

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <span className="site-footer__logo">LOGO</span>
          <p className="site-footer__rights">{t('footer.rights', { year: new Date().getFullYear() })}</p>
        </div>

        {columns.map((column) => (
          <nav className="site-footer__column" key={column.title} aria-label={column.title}>
            <h2 className="site-footer__title">{column.title}</h2>
            <ul>
              {column.links.map((link, index) => (
                <li key={`${link.to}-${index}`}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="site-footer__column site-footer__newsletter">
          <h2 className="site-footer__title">{t('footer.newsletter')}</h2>
          <p className="site-footer__copy">{t('footer.newsletterCopy')}</p>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (email.trim()) setSubscribed(true)
            }}
          >
            <label className="visually-hidden" htmlFor="newsletter-email">
              {t('auth.email')}
            </label>
            <div className="newsletter-field">
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t('footer.emailPlaceholder')}
                required
              />
              <button type="submit" aria-label={t('footer.subscribe')}>
                <ArrowIcon width={14} height={14} />
              </button>
            </div>
          </form>
          {subscribed && <p className="site-footer__note">{t('footer.subscribed')}</p>}

          <ul className="site-footer__socials">
            {socials.map(({ Icon, label }) => (
              <li key={label}>
                <a
                  href={`https://instagram.com/${config.contact?.instagram || 'bogo'}`}
                  aria-label={label}
                  rel="noreferrer noopener"
                  target="_blank"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
