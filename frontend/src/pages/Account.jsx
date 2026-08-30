import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { EmptyState, ErrorState } from '../components/States'
import { api } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../context/StoreProvider'
import { useI18n } from '../i18n'
import { formatMoney } from '../lib/money'
import { errorMessage } from '../lib/errors'

export function SignIn({ mode = 'login' }) {
  const { t } = useI18n()
  const { login, register, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '', first_name: '', last_name: '', phone: '' })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/account" replace />

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'login') await login({ email: form.email, password: form.password })
      else await register(form)
      navigate(location.state?.from || '/account', { replace: true })
    } catch (submitError) {
      setError(submitError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page container auth-page">
      <div className="auth-card">
        <h1 className="page__title">{mode === 'login' ? t('auth.signInTitle') : t('auth.registerTitle')}</h1>
        <form onSubmit={submit} noValidate>
          {mode === 'register' && (
            <div className="form-grid">
              <label className="field">
                <span className="field__label">{t('auth.firstName')}</span>
                <input value={form.first_name} onChange={set('first_name')} autoComplete="given-name" />
              </label>
              <label className="field">
                <span className="field__label">{t('auth.lastName')}</span>
                <input value={form.last_name} onChange={set('last_name')} autoComplete="family-name" />
              </label>
            </div>
          )}
          <label className="field">
            <span className="field__label">{t('auth.email')}</span>
            <input type="email" value={form.email} onChange={set('email')} required autoComplete="email" />
          </label>
          <label className="field">
            <span className="field__label">{t('auth.password')}</span>
            <input
              type="password"
              value={form.password}
              onChange={set('password')}
              required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
            {mode === 'register' && <span className="field__hint">{t('auth.passwordHint')}</span>}
          </label>
          {mode === 'register' && (
            <label className="field">
              <span className="field__label">{t('auth.phone')}</span>
              <input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
            </label>
          )}

          {error && <p className="form-error">{errorMessage(error, t)}</p>}

          <button type="submit" className="pill-button pill-button--dark pill-button--block pill-button--tall" disabled={busy}>
            {busy ? (mode === 'login' ? t('auth.signingIn') : t('auth.creating')) : mode === 'login' ? t('auth.signIn') : t('auth.register')}
          </button>
        </form>

        <p className="auth-card__switch">
          {mode === 'login' ? t('auth.noAccount') : t('auth.hasAccount')}{' '}
          <Link className="link-button" to={mode === 'login' ? '/account/register' : '/account/sign-in'}>
            {mode === 'login' ? t('auth.register') : t('auth.signIn')}
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function Account() {
  const { t } = useI18n()
  const { user, authReady, logout, updateProfile } = useAuth()
  const [tab, setTab] = useState('orders')
  const [profile, setProfile] = useState({ first_name: '', last_name: '', phone: '' })
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const orders = useAsync((signal) => api.orders({ page_size: 20 }, signal), [user?.id], { skip: !user })

  useEffect(() => {
    if (!user) return
    setProfile({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      phone: user.phone || '',
    })
  }, [user])

  if (!authReady) return <div className="page container"><span className="skeleton-line skeleton-line--title" /></div>
  if (!user) return <Navigate to="/account/sign-in" replace />

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setSaved(false)
    setError(null)
    try {
      await updateProfile(profile)
      setSaved(true)
    } catch (saveError) {
      setError(saveError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page container account-page">
      <header className="account-page__head">
        <h1 className="page__title">{t('auth.accountTitle')}</h1>
        <button type="button" className="link-button" onClick={logout}>
          {t('auth.signOut')}
        </button>
      </header>

      <nav className="account-tabs" aria-label={t('auth.accountTitle')}>
        <button type="button" className={tab === 'orders' ? 'is-active' : ''} onClick={() => setTab('orders')}>
          {t('auth.orders')}
        </button>
        <button type="button" className={tab === 'details' ? 'is-active' : ''} onClick={() => setTab('details')}>
          {t('auth.details')}
        </button>
      </nav>

      {tab === 'orders' && (
        <section>
          {orders.loading && <span className="skeleton-line" />}
          {orders.error && <ErrorState error={orders.error} onRetry={orders.reload} compact />}
          {!orders.loading && (orders.data?.results || []).length === 0 && (
            <EmptyState
              message={t('order.noOrders')}
              action={
                <Link className="pill-button pill-button--dark" to="/shop">
                  {t('cart.emptyAction')}
                </Link>
              }
            />
          )}
          <ul className="order-list">
            {(orders.data?.results || []).map((order) => (
              <li key={order.order_number}>
                <Link className="order-list__row" to={`/order/${order.order_number}`}>
                  <span className="order-list__number">{order.order_number}</span>
                  <span className="order-list__date">
                    {new Date(order.created_at).toLocaleDateString()}
                  </span>
                  <span className="order-list__status">{t(`order.statuses.${order.status}`)}</span>
                  <span className="order-list__total">
                    {formatMoney(Number(order.total), { currency: order.currency, rate: 1 })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === 'details' && (
        <section className="account-details">
          <form onSubmit={save}>
            <div className="form-grid">
              <label className="field">
                <span className="field__label">{t('auth.firstName')}</span>
                <input
                  value={profile.first_name}
                  onChange={(event) => setProfile({ ...profile, first_name: event.target.value })}
                />
              </label>
              <label className="field">
                <span className="field__label">{t('auth.lastName')}</span>
                <input
                  value={profile.last_name}
                  onChange={(event) => setProfile({ ...profile, last_name: event.target.value })}
                />
              </label>
              <label className="field">
                <span className="field__label">{t('auth.phone')}</span>
                <input
                  value={profile.phone}
                  onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
                />
              </label>
              <label className="field">
                <span className="field__label">{t('auth.email')}</span>
                <input value={user.email} readOnly disabled />
              </label>
            </div>
            {error && <p className="form-error">{errorMessage(error, t)}</p>}
            {saved && <p className="form-success">{t('auth.profileSaved')}</p>}
            <button type="submit" className="pill-button pill-button--dark" disabled={saving}>
              {saving ? t('auth.saving') : t('auth.save')}
            </button>
          </form>
        </section>
      )}
    </div>
  )
}
