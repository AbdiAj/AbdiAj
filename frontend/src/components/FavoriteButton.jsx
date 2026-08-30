import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HeartIcon } from './Icons'
import { useAuth, useFavorites, useToast } from '../context/StoreProvider'
import { useI18n } from '../i18n'

/**
 * The heart used on cards and the product page. It swaps fill and colour only,
 * so toggling it never changes the layout around it.
 */
export function FavoriteButton({ productId, className = '', size = 17 }) {
  const { t } = useI18n()
  const { user } = useAuth()
  const { favoriteIds, toggleFavorite } = useFavorites()
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)

  const active = favoriteIds.has(productId)

  const onClick = async (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!user) {
      pushToast(t('favorites.signInPrompt'), 'info')
      navigate('/account/sign-in', { state: { from: window.location.pathname } })
      return
    }
    setPending(true)
    try {
      const next = await toggleFavorite(productId)
      pushToast(next ? t('favorites.added') : t('favorites.removed'), 'success')
    } catch {
      pushToast(t('common.error'), 'error')
    } finally {
      setPending(false)
    }
  }

  return (
    <button
      type="button"
      className={`favorite-button ${active ? 'is-active' : ''} ${pending ? 'is-pending' : ''} ${className}`}
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? t('product.removeFromFavorites') : t('product.addToFavorites')}
    >
      <HeartIcon filled={active} width={size} height={size} />
    </button>
  )
}
