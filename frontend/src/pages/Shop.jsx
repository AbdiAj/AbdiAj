import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard, ProductCardSkeleton } from '../components/ProductCard'
import { EmptyState, ErrorState } from '../components/States'
import { api } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { usePreferences } from '../context/StoreProvider'
import { useI18n } from '../i18n'
import { convertFromUsd, formatMoney } from '../lib/money'

const SORTS = ['featured', 'newest', 'price_asc', 'price_desc', 'rating', 'popular', 'name_asc']

export default function Shop() {
  const { t, tr } = useI18n()
  const { money } = usePreferences()
  const [params, setParams] = useSearchParams()

  const query = params.get('q') || ''
  const category = params.get('category') || ''
  const colour = params.get('color') || ''
  const sort = params.get('sort') || 'featured'
  const onSale = params.get('on_sale') === 'true'
  const inStock = params.get('in_stock') === 'true'
  const bestSeller = params.get('best_seller') === 'true'
  const newArrival = params.get('new_arrival') === 'true'
  const page = Number(params.get('page') || 1)

  const facets = useAsync((signal) => api.facets({ currency: 'USD' }, signal), [])

  const requestParams = useMemo(
    () => ({
      search: query || undefined,
      category: category || undefined,
      color: colour || undefined,
      sort,
      on_sale: onSale ? 'true' : undefined,
      in_stock: inStock ? 'true' : undefined,
      best_seller: bestSeller ? 'true' : undefined,
      new_arrival: newArrival ? 'true' : undefined,
      page,
      page_size: 12,
      currency: 'USD',
    }),
    [query, category, colour, sort, onSale, inStock, bestSeller, newArrival, page],
  )

  const { data, loading, error, reload } = useAsync(
    (signal) => api.products(requestParams, signal),
    [JSON.stringify(requestParams)],
  )

  const [items, setItems] = useState([])
  useEffect(() => {
    if (!data) return
    setItems((current) => (page > 1 ? [...current, ...data.results] : data.results))
  }, [data, page])

  useEffect(() => {
    if (page === 1) setItems([])
  }, [query, category, colour, sort, onSale, inStock, bestSeller, newArrival, page])

  const update = useCallback(
    (key, value) => {
      const next = new URLSearchParams(params)
      if (!value || value === 'false') next.delete(key)
      else next.set(key, value)
      next.delete('page')
      setParams(next, { replace: false })
    },
    [params, setParams],
  )

  const clearAll = () => setParams(new URLSearchParams(query ? { q: query } : {}))

  const count = data?.count ?? 0
  const hasMore = Boolean(data?.next)
  const activeFilters = [category, colour, onSale, inStock, bestSeller, newArrival].filter(Boolean).length

  return (
    <div className="page shop-page">
      <div className="container">
        <header className="shop-page__head">
          <div>
            <h1 className="section-heading__title">{query ? `“${query}”` : t('shop.title')}</h1>
            <p className="shop-page__count">
              {loading && items.length === 0
                ? t('common.loading')
                : count === 1
                  ? t('shop.resultsOne')
                  : t('shop.results', { n: count })}
            </p>
          </div>
          <label className="field shop-page__sort">
            <span className="field__label">{t('shop.sort')}</span>
            <select value={sort} onChange={(event) => update('sort', event.target.value)}>
              {SORTS.map((value) => (
                <option key={value} value={value}>
                  {t(`shop.sorts.${value}`)}
                </option>
              ))}
            </select>
          </label>
        </header>

        <div className="shop-page__layout">
          <aside className="shop-filters" aria-label={t('shop.filters')}>
            <div className="shop-filters__head">
              <h2 className="shop-filters__title">{t('shop.filters')}</h2>
              {activeFilters > 0 && (
                <button type="button" className="link-button" onClick={clearAll}>
                  {t('shop.clearFilters')}
                </button>
              )}
            </div>

            <section className="shop-filters__group">
              <h3>{t('shop.category')}</h3>
              <ul>
                {(facets.data?.categories || []).map((entry) => (
                  <li key={entry.slug}>
                    <button
                      type="button"
                      className={entry.slug === category ? 'is-active' : ''}
                      onClick={() => update('category', entry.slug === category ? '' : entry.slug)}
                      aria-pressed={entry.slug === category}
                    >
                      {tr(entry, 'name')}
                      <span>{entry.product_count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section className="shop-filters__group">
              <h3>{t('shop.colour')}</h3>
              <ul className="shop-filters__colours">
                {(facets.data?.colors || []).map((entry) => (
                  <li key={entry.slug}>
                    <button
                      type="button"
                      className={`swatch-option ${entry.slug === colour ? 'is-selected' : ''}`}
                      onClick={() => update('color', entry.slug === colour ? '' : entry.slug)}
                      aria-pressed={entry.slug === colour}
                      title={tr(entry, 'name')}
                    >
                      <span style={{ backgroundColor: entry.hex_code }} />
                      <span className="visually-hidden">{tr(entry, 'name')}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section className="shop-filters__group">
              <h3>{t('shop.price')}</h3>
              <p className="shop-filters__range">
                {facets.data
                  ? `${formatMoney(facets.data.price_usd.min, money)} – ${formatMoney(
                      facets.data.price_usd.max,
                      money,
                    )}`
                  : '—'}
              </p>
              <label className="shop-filters__toggle">
                <input
                  type="checkbox"
                  checked={onSale}
                  onChange={(event) => update('on_sale', event.target.checked ? 'true' : '')}
                />
                <span>{t('shop.onSale')}</span>
              </label>
              <label className="shop-filters__toggle">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(event) => update('in_stock', event.target.checked ? 'true' : '')}
                />
                <span>{t('shop.inStockOnly')}</span>
              </label>
            </section>
          </aside>

          <div className="shop-page__results">
            {error && <ErrorState error={error} onRetry={reload} />}

            {!error && loading && items.length === 0 && (
              <ul className="product-grid">
                {Array.from({ length: 8 }).map((_, index) => (
                  <li key={index}>
                    <ProductCardSkeleton />
                  </li>
                ))}
              </ul>
            )}

            {!error && !loading && items.length === 0 && <EmptyState message={t('shop.empty')} />}

            {items.length > 0 && (
              <ul className="product-grid">
                {items.map((product, index) => (
                  <li key={product.id}>
                    <ProductCard product={product} eager={index < 4} />
                  </li>
                ))}
              </ul>
            )}

            {hasMore && (
              <div className="shop-page__more">
                <button
                  type="button"
                  className="pill-button pill-button--outline"
                  onClick={() => {
                    const next = new URLSearchParams(params)
                    next.set('page', String(page + 1))
                    setParams(next)
                  }}
                  disabled={loading}
                >
                  {loading ? t('common.loading') : t('shop.loadMore')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
