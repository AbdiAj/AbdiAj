import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { BagIcon, ChevronIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from './Icons'
import { SearchOverlay } from './SearchOverlay'
import { useAuth, useCart, useConfig, useFavorites, usePreferences } from '../context/StoreProvider'
import { useI18n } from '../i18n'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'

const CURRENCY_LABEL = { USD: 'USD', PKR: 'PKR' }

function Selector({ label, options, value, onChange, name }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDocumentClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocumentClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocumentClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const current = options.find((option) => option.value === value) || options[0]

  return (
    <div className={`selector ${open ? 'is-open' : ''}`} ref={ref}>
      <button
        type="button"
        className="selector__trigger"
        onClick={() => setOpen((state) => !state)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
      >
        <span>{current?.label}</span>
        <ChevronIcon width={11} height={11} />
      </button>
      <ul className="selector__menu" role="listbox" aria-label={label}>
        {options.map((option) => (
          <li key={option.value}>
            <button
              type="button"
              role="option"
              aria-selected={option.value === value}
              className={option.value === value ? 'is-selected' : ''}
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
              lang={name === 'language' ? option.value : undefined}
            >
              {option.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function NavDropdown({ label, items }) {
  const [open, setOpen] = useState(false)
  const timer = useRef(null)

  const show = () => {
    window.clearTimeout(timer.current)
    setOpen(true)
  }
  const hide = () => {
    timer.current = window.setTimeout(() => setOpen(false), 110)
  }

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <div
      className={`nav-dropdown ${open ? 'is-open' : ''}`}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      <button type="button" className="nav-link nav-dropdown__trigger" aria-expanded={open}>
        {label}
        <ChevronIcon width={10} height={10} />
      </button>
      <div className="nav-dropdown__panel">
        <ul>
          {items.map((item) => (
            <li key={item.to}>
              <Link to={item.to} onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function Header({ transparent = false }) {
  const { t } = useI18n()
  const { language, currency, setLanguage, setCurrency } = usePreferences()
  const { config } = useConfig()
  const { cart } = useCart()
  const { user } = useAuth()
  const { favoriteIds } = useFavorites()
  const location = useLocation()

  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useLockBodyScroll(menuOpen)

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!transparent) return undefined
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [transparent])

  const itemCount = cart?.item_count || 0
  const currencyOptions = (config.currencies || []).map((entry) => ({
    value: entry.code,
    label: CURRENCY_LABEL[entry.code] || entry.code,
  }))
  const languageOptions = [
    { value: 'en', label: 'EN' },
    { value: 'ur', label: 'اردو' },
  ]

  const shopItems = [
    { to: '/shop', label: t('nav.allBags') },
    { to: '/shop?best_seller=true', label: t('nav.bestSellers') },
    { to: '/shop?new_arrival=true', label: t('nav.newArrivals') },
    { to: '/shop?on_sale=true', label: t('nav.sale') },
  ]
  const contactItems = [
    { to: '/contact', label: t('footer.contactUs') },
    { to: '/page/about', label: t('footer.aboutUs') },
    { to: '/journal', label: t('nav.journal') },
  ]

  return (
    <>
      <header
        className={[
          'site-header',
          transparent ? 'site-header--overlay' : 'site-header--solid',
          scrolled ? 'is-scrolled' : '',
        ].join(' ')}
      >
        <div className="site-header__bar container-wide">
          <nav className="site-header__nav site-header__nav--start" aria-label={t('nav.menu')}>
            <NavLink className="nav-link" to="/page/about">
              {t('nav.about')}
            </NavLink>
            <NavLink className="nav-link" to="/journal">
              {t('nav.journal')}
            </NavLink>
            <NavDropdown label={t('nav.contact')} items={contactItems} />
          </nav>

          <button
            type="button"
            className="site-header__burger"
            onClick={() => setMenuOpen(true)}
            aria-label={t('nav.openMenu')}
          >
            <MenuIcon width={20} height={20} />
          </button>

          <Link className="site-header__logo" to="/" aria-label="BOGO — home">
            LOGO
          </Link>

          <div className="site-header__nav site-header__nav--end">
            <nav className="site-header__nav-links" aria-label={t('nav.shop')}>
              <NavDropdown label={t('nav.shop')} items={shopItems} />
              <NavLink className="nav-link" to="/contact">
                {t('nav.contact')}
              </NavLink>
            </nav>

            <div className="site-header__actions">
              <button
                type="button"
                className="icon-button"
                onClick={() => setSearchOpen(true)}
                aria-label={t('nav.search')}
              >
                <SearchIcon />
              </button>
              <Link className="icon-button" to="/favorites" aria-label={t('nav.favorites')}>
                <HeartIcon />
                {favoriteIds.size > 0 && <span className="icon-button__badge">{favoriteIds.size}</span>}
              </Link>
              <Link className="icon-button" to="/cart" aria-label={t('nav.cart')}>
                <BagIcon />
                {itemCount > 0 && <span className="icon-button__badge">{itemCount}</span>}
              </Link>
              <Link className="icon-button icon-button--account" to="/account" aria-label={t('nav.account')}>
                <UserIcon />
              </Link>
            </div>

            <Link className="pill-button pill-button--light site-header__cta" to="/shop">
              {t('nav.discoverBag')}
            </Link>
          </div>
        </div>

        <div className="site-header__prefs container-wide">
          <div className="pref-group">
            <Selector
              name="language"
              label={t('nav.language')}
              options={languageOptions}
              value={language}
              onChange={setLanguage}
            />
            <span className="pref-group__divider" aria-hidden="true" />
            <Selector
              name="currency"
              label={t('nav.currency')}
              options={currencyOptions}
              value={currency}
              onChange={setCurrency}
            />
          </div>
        </div>
      </header>

      <div className={`mobile-menu ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        <div className="mobile-menu__panel">
          <div className="mobile-menu__head">
            <span className="site-header__logo">LOGO</span>
            <button
              type="button"
              className="icon-button"
              onClick={() => setMenuOpen(false)}
              aria-label={t('nav.closeMenu')}
            >
              <CloseIcon />
            </button>
          </div>
          <nav className="mobile-menu__nav" aria-label={t('nav.menu')}>
            <Link to="/shop">{t('nav.allBags')}</Link>
            <Link to="/shop?best_seller=true">{t('nav.bestSellers')}</Link>
            <Link to="/shop?new_arrival=true">{t('nav.newArrivals')}</Link>
            <Link to="/shop?on_sale=true">{t('nav.sale')}</Link>
            <Link to="/journal">{t('nav.journal')}</Link>
            <Link to="/page/about">{t('nav.about')}</Link>
            <Link to="/contact">{t('nav.contact')}</Link>
            <Link to="/favorites">{t('nav.favorites')}</Link>
            <Link to="/account">{user ? t('auth.accountTitle') : t('auth.signIn')}</Link>
          </nav>
          <div className="mobile-menu__prefs">
            <Selector
              name="language"
              label={t('nav.language')}
              options={languageOptions}
              value={language}
              onChange={setLanguage}
            />
            <Selector
              name="currency"
              label={t('nav.currency')}
              options={currencyOptions}
              value={currency}
              onChange={setCurrency}
            />
          </div>
        </div>
        <button
          type="button"
          className="mobile-menu__scrim"
          onClick={() => setMenuOpen(false)}
          tabIndex={-1}
          aria-hidden="true"
        />
      </div>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
