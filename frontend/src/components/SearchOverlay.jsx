import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CloseIcon, SearchIcon } from './Icons'
import { PriceGroup } from './Price'
import { api } from '../api/client'
import { useI18n } from '../i18n'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'

/** Search panel behind the header's magnifier. Queries Django on every keystroke. */
export function SearchOverlay({ open, onClose }) {
  const { t, tr } = useI18n()
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const [term, setTerm] = useState('')
  const [state, setState] = useState({ results: [], count: 0, loading: false, error: null })

  useLockBodyScroll(open)

  useEffect(() => {
    if (!open) return undefined
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60)
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  useEffect(() => {
    if (!open) {
      setTerm('')
      setState({ results: [], count: 0, loading: false, error: null })
    }
  }, [open])

  useEffect(() => {
    const query = term.trim()
    if (query.length < 2) {
      setState({ results: [], count: 0, loading: false, error: null })
      return undefined
    }
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setState((current) => ({ ...current, loading: true, error: null }))
      api
        .search({ q: query, limit: 6, currency: 'USD' }, controller.signal)
        .then((data) =>
          setState({ results: data.results || [], count: data.count || 0, loading: false, error: null }),
        )
        .catch((error) => {
          if (error?.name === 'AbortError') return
          setState({ results: [], count: 0, loading: false, error })
        })
    }, 260)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [term])

  const suggestions = useMemo(
    () => ['Crossbody', 'Tote', 'Clay', 'BG-MOS-001', 'Shoulder Bag'],
    [],
  )

  const submit = (event) => {
    event.preventDefault()
    const query = term.trim()
    if (!query) return
    onClose()
    navigate(`/shop?q=${encodeURIComponent(query)}`)
  }

  return (
    <div className={`search-overlay ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <button type="button" className="search-overlay__scrim" onClick={onClose} tabIndex={-1} aria-hidden="true" />
      <div className="search-overlay__panel" role="dialog" aria-modal="true" aria-label={t('search.title')}>
        <form className="search-overlay__form" onSubmit={submit} role="search">
          <SearchIcon width={19} height={19} />
          <input
            ref={inputRef}
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder={t('search.placeholder')}
            aria-label={t('search.title')}
            autoComplete="off"
          />
          <button type="button" className="icon-button" onClick={onClose} aria-label={t('search.close')}>
            <CloseIcon />
          </button>
        </form>

        <div className="search-overlay__body" aria-live="polite">
          {term.trim().length < 2 && (
            <div className="search-overlay__hint">
              <p className="eyebrow">{t('search.recent')}</p>
              <ul className="search-overlay__chips">
                {suggestions.map((suggestion) => (
                  <li key={suggestion}>
                    <button type="button" onClick={() => setTerm(suggestion)}>
                      {suggestion}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {state.loading && (
            <ul className="search-overlay__results">
              {[0, 1, 2].map((index) => (
                <li key={index} className="search-result search-result--skeleton">
                  <span className="search-result__media skeleton-block" />
                  <span className="skeleton-line" />
                </li>
              ))}
            </ul>
          )}

          {!state.loading && state.error && <p className="form-error">{t('common.networkError')}</p>}

          {!state.loading && !state.error && term.trim().length >= 2 && (
            <>
              {state.results.length === 0 ? (
                <p className="search-overlay__empty">{t('search.noResults', { q: term.trim() })}</p>
              ) : (
                <>
                  <p className="eyebrow">{t('search.resultsFor', { n: state.count, q: term.trim() })}</p>
                  <ul className="search-overlay__results">
                    {state.results.map((product) => (
                      <li key={product.id}>
                        <Link className="search-result" to={`/product/${product.slug}`} onClick={onClose}>
                          <span className="search-result__media">
                            {product.image && <img src={product.image} alt="" loading="lazy" />}
                          </span>
                          <span className="search-result__text">
                            <span className="search-result__name">{tr(product, 'name')}</span>
                            <span className="search-result__meta">{tr(product.category, 'name')}</span>
                          </span>
                          <PriceGroup price={product.price} salePrice={product.sale_price} size="inline" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {state.count > state.results.length && (
                    <button type="button" className="link-button" onClick={submit}>
                      {t('search.viewAll')}
                    </button>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
