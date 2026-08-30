import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StarIcon } from './Icons'
import { Stars } from './Stars'
import { ErrorState } from './States'
import { api } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { useAuth, useToast } from '../context/StoreProvider'
import { useI18n } from '../i18n'

function RatingInput({ value, onChange, label }) {
  const { t } = useI18n()
  return (
    <fieldset className="rating-input">
      <legend className="field__label">{label}</legend>
      <div className="rating-input__stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={star <= value ? 'is-active' : ''}
            onClick={() => onChange(star)}
            aria-label={t('reviews.ratingLabel', { n: star })}
            aria-pressed={star === value}
          >
            <StarIcon width={20} height={20} fill={star <= value ? 1 : 0} />
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function Reviews({ slug, product }) {
  const { t } = useI18n()
  const { user } = useAuth()
  const { pushToast } = useToast()
  const { data, loading, error, reload } = useAsync((signal) => api.reviews(slug, signal), [slug])

  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)
  const [open, setOpen] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setFormError(null)
    try {
      await api.submitReview(slug, { rating, title, body })
      pushToast(t('reviews.thanks'), 'success')
      setOpen(false)
      setTitle('')
      setBody('')
      reload()
    } catch (submitException) {
      setFormError(submitException)
    } finally {
      setSubmitting(false)
    }
  }

  const reviews = data?.results || []
  const average = Number(data?.average ?? product?.rating_average ?? 0)
  const count = data?.count ?? product?.rating_count ?? 0
  const mine = data?.my_review

  return (
    <section className="section reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="reviews__head">
        <h2 className="section-heading__title" id="reviews-title">
          {t('reviews.title')}
        </h2>
        <div className="reviews__summary">
          <span className="reviews__average">{average.toFixed(1)}</span>
          <Stars value={average} showCount={false} size={14} />
          <span className="reviews__count">
            {count === 1 ? t('reviews.countLabelOne') : t('reviews.countLabel', { n: count })}
          </span>
        </div>
      </div>

      {error && <ErrorState error={error} onRetry={reload} compact />}

      <div className="reviews__layout">
        <div className="reviews__list">
          {loading && (
            <>
              <span className="skeleton-line skeleton-line--title" />
              <span className="skeleton-line" />
              <span className="skeleton-line skeleton-line--short" />
            </>
          )}
          {!loading && reviews.length === 0 && !error && <p className="reviews__empty">{t('reviews.empty')}</p>}
          {!loading &&
            reviews.map((review) => (
              <article className="review" key={review.id}>
                <header className="review__head">
                  <Stars value={review.rating} showCount={false} size={12} />
                  <span className="review__author">{review.author}</span>
                  {review.is_verified_purchase && (
                    <span className="review__verified">{t('reviews.verified')}</span>
                  )}
                </header>
                {review.title && <h3 className="review__title">{review.title}</h3>}
                {review.body && <p className="review__body">{review.body}</p>}
              </article>
            ))}
        </div>

        <aside className="reviews__form">
          {!user && (
            <p className="reviews__prompt">
              <Link className="link-button" to="/account/sign-in">
                {t('reviews.signInPrompt')}
              </Link>
            </p>
          )}

          {user && !open && (
            <button type="button" className="pill-button pill-button--outline" onClick={() => setOpen(true)}>
              {mine ? t('reviews.update') : t('reviews.write')}
            </button>
          )}

          {user && open && (
            <form className="review-form" onSubmit={submit}>
              <RatingInput value={rating} onChange={setRating} label={t('reviews.rating')} />
              <label className="field">
                <span className="field__label">{t('reviews.reviewTitle')}</span>
                <input
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={140}
                />
              </label>
              <label className="field">
                <span className="field__label">{t('reviews.reviewBody')}</span>
                <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={4} />
              </label>
              {formError && <p className="form-error">{formError.message}</p>}
              <div className="review-form__actions">
                <button type="submit" className="pill-button pill-button--dark" disabled={submitting}>
                  {submitting ? t('reviews.submitting') : t('reviews.submit')}
                </button>
                <button type="button" className="pill-button pill-button--ghost" onClick={() => setOpen(false)}>
                  {t('common.close')}
                </button>
              </div>
            </form>
          )}
        </aside>
      </div>
    </section>
  )
}
