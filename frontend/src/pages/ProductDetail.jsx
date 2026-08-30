import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowIcon } from '../components/Icons'
import { FavoriteButton } from '../components/FavoriteButton'
import { PriceGroup, useFormatMoney } from '../components/Price'
import { ProductCard } from '../components/ProductCard'
import { Stars } from '../components/Stars'
import { ErrorState } from '../components/States'
import { Reviews } from '../components/Reviews'
import { WhatsAppOrderButton } from '../components/WhatsAppOrder'
import { api } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { useCart, useConfig, useToast } from '../context/StoreProvider'
import { useI18n } from '../i18n'
import { usdOf } from '../lib/money'
import { errorMessage } from '../lib/errors'

export default function ProductDetail() {
  const { slug } = useParams()
  const { t, tr } = useI18n()
  const { addToCart } = useCart()
  const { config } = useConfig()
  const { pushToast } = useToast()
  const formatMoney = useFormatMoney()

  const { data: product, loading, error, reload } = useAsync(
    (signal) => api.product(slug, { currency: 'USD' }, signal),
    [slug],
  )

  const [imageIndex, setImageIndex] = useState(0)
  const [variantId, setVariantId] = useState(null)
  const [colorId, setColorId] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState(null)

  useEffect(() => {
    setImageIndex(0)
    setQuantity(1)
    setAddError(null)
    if (!product) return
    setVariantId(product.variants?.find((variant) => variant.in_stock)?.id ?? product.variants?.[0]?.id ?? null)
    setColorId(product.colors?.[0]?.id ?? null)
  }, [product])

  const selectedVariant = useMemo(
    () => product?.variants?.find((variant) => variant.id === variantId) || null,
    [product, variantId],
  )
  const selectedColor = useMemo(
    () => product?.colors?.find((colour) => colour.id === colorId) || null,
    [product, colorId],
  )

  const images = product?.images?.length ? product.images : []
  const maxQuantity = Math.min(
    config.max_quantity_per_item || 10,
    selectedVariant ? selectedVariant.stock_quantity : product?.stock_quantity || 0,
  )
  const available = selectedVariant ? selectedVariant.in_stock : product?.in_stock

  const currentPrice = selectedVariant?.price || product?.current_price

  const onAdd = async () => {
    if (!product) return
    setAdding(true)
    setAddError(null)
    try {
      await addToCart({
        product_id: product.id,
        variant_id: variantId,
        color_id: colorId,
        quantity,
      })
      pushToast(t('product.added'), 'success')
    } catch (submitError) {
      setAddError(submitError)
    } finally {
      setAdding(false)
    }
  }

  if (loading) {
    return (
      <div className="container page product-page">
        <div className="product-page__grid">
          <div className="product-gallery">
            <div className="product-gallery__main skeleton-block" />
          </div>
          <div className="product-summary">
            <span className="skeleton-line skeleton-line--title" />
            <span className="skeleton-line skeleton-line--short" />
            <span className="skeleton-line skeleton-line--price" />
            <span className="skeleton-line" />
            <span className="skeleton-line" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="container page">
        <ErrorState error={error} onRetry={reload} />
        <div className="state">
          <Link className="pill-button pill-button--outline" to="/shop">
            {t('product.backToShop')}
          </Link>
        </div>
      </div>
    )
  }

  const name = tr(product, 'name')
  const description = tr(product, 'description')
  const materials = tr(product, 'materials')

  const whatsAppLines = [
    {
      name,
      variant: selectedVariant ? tr(selectedVariant, 'name') : null,
      colour: selectedColor ? tr(selectedColor, 'name') : null,
      quantity,
      price: currentPrice,
    },
  ]
  const lineTotalUsd = (usdOf(currentPrice) || 0) * quantity

  return (
    <div className="page product-page">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">{t('common.breadcrumbHome')}</Link>
          <span aria-hidden="true">/</span>
          <Link to={`/shop?category=${product.category.slug}`}>{tr(product.category, 'name')}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{name}</span>
        </nav>

        <div className="product-page__grid">
          <div className="product-gallery">
            <div className="product-gallery__main">
              {images[imageIndex]?.image ? (
                <img
                  src={images[imageIndex].image}
                  alt={tr(images[imageIndex], 'alt_text') || name}
                  width="900"
                  height="1050"
                  decoding="async"
                />
              ) : (
                <div className="product-gallery__placeholder" aria-hidden="true" />
              )}
              {product.is_on_sale && (
                <span className="product-page__badge">{t('product.save', { n: product.discount_percent })}</span>
              )}
            </div>
            {images.length > 1 && (
              <ul className="product-gallery__thumbs" aria-label={t('product.gallery')}>
                {images.map((image, index) => (
                  <li key={image.id}>
                    <button
                      type="button"
                      className={index === imageIndex ? 'is-active' : ''}
                      onClick={() => setImageIndex(index)}
                      aria-label={t('product.viewImage', { n: index + 1 })}
                      aria-current={index === imageIndex}
                    >
                      <img src={image.image} alt="" loading="lazy" decoding="async" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="product-summary">
            <p className="product-summary__category">{tr(product.category, 'name')}</p>
            <div className="product-summary__headline">
              <h1 className="product-summary__name">{name}</h1>
              <FavoriteButton productId={product.id} size={20} />
            </div>

            <div className="product-summary__rating">
              <Stars value={product.rating_average} count={product.rating_count} />
              {product.rating_count > 0 && (
                <a className="link-button" href="#reviews">
                  {product.rating_count === 1
                    ? t('reviews.countLabelOne')
                    : t('reviews.countLabel', { n: product.rating_count })}
                </a>
              )}
            </div>

            <PriceGroup price={product.price} salePrice={selectedVariant?.price || product.sale_price} size="large" />

            {description && <p className="product-summary__description">{description}</p>}

            {product.colors?.length > 0 && (
              <fieldset className="option-group">
                <legend className="option-group__legend">
                  {t('product.selectColor')}
                  {selectedColor && <span className="option-group__value">{tr(selectedColor, 'name')}</span>}
                </legend>
                <div className="option-group__swatches">
                  {product.colors.map((colour) => (
                    <button
                      key={colour.id}
                      type="button"
                      className={`swatch-option ${colour.id === colorId ? 'is-selected' : ''}`}
                      onClick={() => setColorId(colour.id)}
                      aria-pressed={colour.id === colorId}
                      aria-label={tr(colour, 'name')}
                      title={tr(colour, 'name')}
                    >
                      <span style={{ backgroundColor: colour.hex_code }} />
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {product.variants?.length > 0 && (
              <fieldset className="option-group">
                <legend className="option-group__legend">{t('product.variant')}</legend>
                <div className="option-group__chips">
                  {product.variants.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      className={`chip ${variant.id === variantId ? 'is-selected' : ''}`}
                      onClick={() => setVariantId(variant.id)}
                      disabled={!variant.in_stock}
                      aria-pressed={variant.id === variantId}
                    >
                      {tr(variant, 'name')}
                      {!variant.in_stock && <span className="chip__note">{t('product.outOfStock')}</span>}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="product-summary__buy">
              <div className="quantity-stepper">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1}
                  aria-label={t('product.decrease')}
                >
                  −
                </button>
                <span className="quantity-stepper__value" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(maxQuantity || 1, value + 1))}
                  disabled={quantity >= maxQuantity}
                  aria-label={t('product.increase')}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="pill-button pill-button--dark pill-button--tall product-summary__add"
                onClick={onAdd}
                disabled={!available || adding}
              >
                {adding ? t('product.adding') : available ? t('product.addToCart') : t('product.outOfStock')}
              </button>
            </div>

            <WhatsAppOrderButton
              lines={whatsAppLines}
              totals={{ subtotal: lineTotalUsd, total: lineTotalUsd }}
              variant="outline"
              className="product-summary__whatsapp"
            />

            {addError && <p className="form-error">{errorMessage(addError, t)}</p>}

            <p className="product-summary__stock">
              {!available
                ? t('product.outOfStock')
                : maxQuantity <= (product.low_stock_threshold || 3)
                  ? t('product.lowStock', { n: maxQuantity })
                  : t('product.inStock')}
            </p>

            <dl className="product-summary__details">
              <div>
                <dt>{t('product.sku')}</dt>
                <dd>{selectedVariant?.sku || product.sku}</dd>
              </div>
              {materials && (
                <div>
                  <dt>{t('product.materials')}</dt>
                  <dd>{materials}</dd>
                </div>
              )}
              <div>
                <dt>{t('product.category')}</dt>
                <dd>{tr(product.category, 'name')}</dd>
              </div>
            </dl>
          </div>
        </div>

        <Reviews slug={slug} product={product} />

        {product.related?.length > 0 && (
          <section className="section related" aria-labelledby="related-title">
            <h2 className="section-heading__title" id="related-title">
              {t('product.relatedTitle')}
            </h2>
            <ul className="product-grid">
              {product.related.map((related) => (
                <li key={related.id}>
                  <ProductCard product={related} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
