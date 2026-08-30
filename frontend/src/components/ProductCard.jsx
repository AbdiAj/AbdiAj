import { Link } from 'react-router-dom'
import { FavoriteButton } from './FavoriteButton'
import { PriceGroup } from './Price'
import { Stars } from './Stars'
import { useI18n } from '../i18n'

export function ProductCard({ product, eager = false }) {
  const { t, tr } = useI18n()
  if (!product) return null

  const name = tr(product, 'name')
  const categoryName = tr(product.category, 'name')
  const colourName = tr(product, 'subtitle')
  const alt = `${name} — ${categoryName}`

  return (
    <article className="product-card">
      <Link className="product-card__link" to={`/product/${product.slug}`}>
        <div className="product-card__media">
          <span className="product-card__eyebrow">{categoryName}</span>
          {product.image ? (
            <img
              className="product-card__image"
              src={product.image}
              alt={alt}
              width="900"
              height="1050"
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
            />
          ) : (
            <div className="product-card__image product-card__image--empty" aria-hidden="true" />
          )}
          {product.hover_image && (
            <img
              className="product-card__image product-card__image--hover"
              src={product.hover_image}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
            />
          )}
          {!product.in_stock && <span className="product-card__flag">{t('product.outOfStock')}</span>}
        </div>

        <div className="product-card__body">
          <h3 className="product-card__name">{name}</h3>
          {colourName && <p className="product-card__colour">{colourName}</p>}
          <PriceGroup price={product.price} salePrice={product.sale_price} />
          {product.colors?.length > 0 && (
            <ul className="swatches" aria-label={t('product.selectColor')}>
              {product.colors.slice(0, 4).map((colour) => (
                <li key={colour.id}>
                  <span
                    className="swatches__dot"
                    style={{ backgroundColor: colour.hex_code }}
                    title={tr(colour, 'name')}
                  />
                  <span className="visually-hidden">{tr(colour, 'name')}</span>
                </li>
              ))}
            </ul>
          )}
          <Stars value={product.rating_average} count={product.rating_count} />
        </div>
      </Link>
      <FavoriteButton productId={product.id} className="product-card__favorite" />
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="product-card product-card--skeleton" aria-hidden="true">
      <div className="product-card__media skeleton-block" />
      <div className="product-card__body">
        <span className="skeleton-line skeleton-line--title" />
        <span className="skeleton-line skeleton-line--short" />
        <span className="skeleton-line skeleton-line--price" />
      </div>
    </div>
  )
}
