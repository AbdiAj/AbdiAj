import { Link } from 'react-router-dom'
import { ProductCard, ProductCardSkeleton } from '../components/ProductCard'
import { EmptyState, ErrorState } from '../components/States'
import { api } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { useAuth, useFavorites } from '../context/StoreProvider'
import { useI18n } from '../i18n'

export default function Favorites() {
  const { t } = useI18n()
  const { user, authReady } = useAuth()
  const { favoriteIds } = useFavorites()

  const { data, loading, error, reload } = useAsync(
    (signal) => api.favorites({ currency: 'USD' }, signal),
    [user?.id, favoriteIds.size],
    { skip: !user },
  )

  if (!authReady) {
    return (
      <div className="page container">
        <span className="skeleton-line skeleton-line--title" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="page container">
        <h1 className="page__title">{t('favorites.title')}</h1>
        <EmptyState
          message={t('favorites.signInPrompt')}
          action={
            <Link className="pill-button pill-button--dark" to="/account/sign-in">
              {t('auth.signIn')}
            </Link>
          }
        />
      </div>
    )
  }

  const products = data?.results || []

  return (
    <div className="page container">
      <h1 className="page__title">{t('favorites.title')}</h1>
      {error && <ErrorState error={error} onRetry={reload} />}
      {loading && (
        <ul className="product-grid">
          {Array.from({ length: 4 }).map((_, index) => (
            <li key={index}>
              <ProductCardSkeleton />
            </li>
          ))}
        </ul>
      )}
      {!loading && !error && products.length === 0 && (
        <EmptyState
          message={t('favorites.empty')}
          action={
            <Link className="pill-button pill-button--dark" to="/shop">
              {t('cart.emptyAction')}
            </Link>
          }
        />
      )}
      {products.length > 0 && (
        <ul className="product-grid">
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
