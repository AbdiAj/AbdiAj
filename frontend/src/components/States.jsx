import { useI18n } from '../i18n'
import { ProductCardSkeleton } from './ProductCard'

export function ErrorState({ error, onRetry, compact = false }) {
  const { t } = useI18n()
  const isNetwork = error?.code === 'network_error'
  const key = error?.code && t(`errors.${error.code}`) !== `errors.${error.code}` ? `errors.${error.code}` : null
  const message = isNetwork ? t('common.networkError') : key ? t(key) : error?.message || t('common.error')

  return (
    <div className={`state state--error ${compact ? 'state--compact' : ''}`} role="alert">
      <p className="state__message">{message}</p>
      {onRetry && (
        <button type="button" className="pill-button pill-button--dark" onClick={onRetry}>
          {t('common.retry')}
        </button>
      )}
    </div>
  )
}

export function EmptyState({ message, action }) {
  return (
    <div className="state state--empty">
      <p className="state__message">{message}</p>
      {action}
    </div>
  )
}

export function ProductGridSkeleton({ count = 4 }) {
  return (
    <ul className="product-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <li key={index}>
          <ProductCardSkeleton />
        </li>
      ))}
    </ul>
  )
}

export function InlineSpinner({ label }) {
  const { t } = useI18n()
  return (
    <p className="inline-spinner" role="status">
      {label || t('common.loading')}
    </p>
  )
}
