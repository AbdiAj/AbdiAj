import { Link, useParams } from 'react-router-dom'
import { EmptyState, ErrorState } from '../components/States'
import { api } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { useI18n } from '../i18n'

export function JournalList() {
  const { t, tr } = useI18n()
  const { data, loading, error, reload } = useAsync((signal) => api.journal({ page_size: 12 }, signal), [])
  const posts = data?.results || []

  return (
    <div className="page container">
      <h1 className="page__title">{t('journal.title')}</h1>
      {error && <ErrorState error={error} onRetry={reload} />}
      {loading && <span className="skeleton-line skeleton-line--title" />}
      {!loading && posts.length === 0 && !error && <EmptyState message={t('journal.empty')} />}
      <ul className="journal-grid">
        {posts.map((post) => (
          <li key={post.id}>
            <Link className="journal-card" to={`/journal/${post.slug}`}>
              {post.cover_image && (
                <span className="journal-card__media">
                  <img src={post.cover_image} alt="" loading="lazy" />
                </span>
              )}
              <h2 className="journal-card__title">{tr(post, 'title')}</h2>
              <p className="journal-card__excerpt">{tr(post, 'excerpt')}</p>
              <span className="text-link">{t('journal.readMore')}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function JournalPost() {
  const { slug } = useParams()
  const { t, tr } = useI18n()
  const { data, loading, error, reload } = useAsync((signal) => api.journalPost(slug, signal), [slug])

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
      <Link className="link-button" to="/journal">
        {t('journal.back')}
      </Link>
      <h1 className="page__title">{tr(data, 'title')}</h1>
      {data.cover_image && <img className="article__cover" src={data.cover_image} alt="" />}
      {tr(data, 'body')
        .split('\n\n')
        .map((paragraph, index) => (
          <p className="article__paragraph" key={index}>
            {paragraph}
          </p>
        ))}
    </article>
  )
}
