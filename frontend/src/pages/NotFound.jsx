import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'

export default function NotFound() {
  const { t } = useI18n()
  return (
    <div className="page container">
      <div className="state">
        <h1 className="page__title">404</h1>
        <p className="state__message">{t('common.notFound')}</p>
        <Link className="pill-button pill-button--dark" to="/">
          {t('common.backHome')}
        </Link>
      </div>
    </div>
  )
}
