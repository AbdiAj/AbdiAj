import { useParams } from 'react-router-dom'
import { ErrorState } from '../components/States'
import { api } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { useConfig } from '../context/StoreProvider'
import { useI18n } from '../i18n'

export default function StaticPage({ slug: fixedSlug }) {
  const params = useParams()
  const slug = fixedSlug || params.slug
  const { t, tr } = useI18n()
  const { config } = useConfig()
  const { data, loading, error, reload } = useAsync((signal) => api.page(slug, signal), [slug])

  if (loading) {
    return (
      <div className="page container">
        <span className="skeleton-line skeleton-line--title" />
        <span className="skeleton-line" />
      </div>
    )
  }
  if (error || !data) {
    return (
      <div className="page container">
        <ErrorState error={error} onRetry={reload} />
      </div>
    )
  }

  return (
    <article className="page container article">
      <h1 className="page__title">{tr(data, 'title')}</h1>
      {tr(data, 'intro') && <p className="article__lede">{tr(data, 'intro')}</p>}
      {tr(data, 'body')
        .split('\n\n')
        .map((paragraph, index) => (
          <p className="article__paragraph" key={index}>
            {paragraph}
          </p>
        ))}

      {slug === 'contact' && (
        <dl className="article__contact">
          {config.contact?.email && (
            <div>
              <dt>{t('auth.email')}</dt>
              <dd>
                <a href={`mailto:${config.contact.email}`}>{config.contact.email}</a>
              </dd>
            </div>
          )}
          {config.contact?.phone && (
            <div>
              <dt>{t('auth.phone')}</dt>
              <dd>{config.contact.phone}</dd>
            </div>
          )}
        </dl>
      )}
    </article>
  )
}
