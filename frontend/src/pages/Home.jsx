import { Link } from 'react-router-dom'
import { ArrowIcon, SERVICE_ICONS, StarIcon } from '../components/Icons'
import { Hero } from '../components/Hero'
import { ProductCarousel } from '../components/ProductCarousel'
import { SectionHeading } from '../components/SectionHeading'
import { ErrorState } from '../components/States'
import { api } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { useReveal } from '../hooks/useReveal'
import { useI18n } from '../i18n'

export default function Home() {
  const { t, tr } = useI18n()

  const content = useAsync((signal) => api.homepage(signal), [])
  const best = useAsync((signal) => api.bestSellers({ limit: 8, currency: 'USD' }, signal), [])
  const regular = useAsync((signal) => api.regularSellers({ limit: 8, currency: 'USD' }, signal), [])

  const homepage = content.data || {}
  const editorial = homepage.editorial_banners?.[0]
  const promo = homepage.promo_banners?.[0]

  const editorialRef = useReveal()
  const promoRef = useReveal()
  const servicesRef = useReveal()
  const instagramRef = useReveal()

  return (
    <>
      <Hero slides={homepage.hero_slides || []} loading={content.loading} />

      <div className="marquee">
        <div className="container-wide marquee__inner">
          {(homepage.marquee || []).map((item, index) => (
            <span className="marquee__item" key={item.id}>
              {item.show_stars && (
                <span className="marquee__stars" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <StarIcon key={star} width={9} height={9} fill={1} />
                  ))}
                </span>
              )}
              {tr(item, 'label')}
              {index < (homepage.marquee || []).length - 1 && (
                <span className="marquee__divider" aria-hidden="true" />
              )}
            </span>
          ))}
        </div>
      </div>

      <section className="section section--best" aria-labelledby="best-sellers-title">
        <div className="container">
          <SectionHeading
            title={<span id="best-sellers-title">{t('home.bestSellerTitle')}</span>}
            subtitle={t('home.bestSellerSubtitle')}
          />
          {best.error ? (
            <ErrorState error={best.error} onRetry={best.reload} />
          ) : (
            <ProductCarousel products={best.data?.results || []} loading={best.loading} />
          )}
        </div>
      </section>

      {editorial && (
        <section className="editorial reveal" ref={editorialRef} aria-label={tr(editorial, 'title')}>
          <img
            className="editorial__image"
            src={editorial.image}
            alt={tr(editorial, 'image_alt')}
            loading="lazy"
            decoding="async"
          />
        </section>
      )}

      <section className="section section--regular" aria-labelledby="regular-sellers-title">
        <div className="container">
          <SectionHeading
            align="start"
            title={<span id="regular-sellers-title">{t('home.regularSellerTitle')}</span>}
            subtitle={t('home.regularSellerSubtitle')}
            action={{ to: '/shop', label: t('home.viewMore') }}
          />
          {regular.error ? (
            <ErrorState error={regular.error} onRetry={regular.reload} />
          ) : (
            <ProductCarousel products={regular.data?.results || []} loading={regular.loading} />
          )}
        </div>
      </section>

      {promo && (
        <section className="section section--promo">
          <div className="container">
            <div className="promo reveal" ref={promoRef}>
              <div className="promo__copy">
                <h2 className="promo__title">{tr(promo, 'title')}</h2>
                <p className="promo__subtitle">{tr(promo, 'subtitle')}</p>
                <Link className="pill-button pill-button--light promo__cta" to={promo.cta_url || '/shop'}>
                  <span>{tr(promo, 'cta_label')}</span>
                  <span className="pill-button__arrow" aria-hidden="true">
                    <ArrowIcon width={13} height={13} />
                  </span>
                </Link>
              </div>
              <img
                className="promo__image"
                src={promo.image}
                alt={tr(promo, 'image_alt')}
                loading="lazy"
                decoding="async"
              />
              <span className="promo__logo" aria-hidden="true">
                LOGO
              </span>
            </div>
          </div>
        </section>
      )}

      <section className="services reveal" ref={servicesRef} aria-label={t('footer.customerService')}>
        <div className="container services__inner">
          {(homepage.service_features || []).map((feature) => {
            const Icon = SERVICE_ICONS[feature.icon] || SERVICE_ICONS.store
            return (
              <div className="service" key={feature.id}>
                <span className="service__icon" aria-hidden="true">
                  <Icon width={21} height={21} />
                </span>
                <span className="service__text">
                  <span className="service__title">{tr(feature, 'title')}</span>
                  <span className="service__description">{tr(feature, 'description')}</span>
                </span>
              </div>
            )
          })}
        </div>
      </section>

      {(homepage.instagram || []).length > 0 && (
        <section className="instagram reveal" ref={instagramRef} aria-label="Instagram">
          <p className="instagram__handle">@bogo</p>
          <ul className="instagram__grid container-wide">
            {homepage.instagram.map((post) => (
              <li key={post.id}>
                <img src={post.image} alt={tr(post, 'caption')} loading="lazy" decoding="async" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
