import { StarIcon } from './Icons'
import { useI18n } from '../i18n'

export function Stars({ value = 0, count = null, size = 11, showCount = true }) {
  const { t } = useI18n()
  const rating = Math.max(0, Math.min(5, Number(value) || 0))

  return (
    <span className="stars" title={t('reviews.ratingLabel', { n: rating.toFixed(1) })}>
      <span className="stars__icons" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((index) => (
          <StarIcon key={index} width={size} height={size} fill={Math.max(0, Math.min(1, rating - index))} />
        ))}
      </span>
      {showCount && count !== null && <span className="stars__count">({count})</span>}
      <span className="visually-hidden">{t('reviews.ratingLabel', { n: rating.toFixed(1) })}</span>
    </span>
  )
}
