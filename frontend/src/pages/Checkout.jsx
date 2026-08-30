import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useFormatMoney } from '../components/Price'
import { WhatsAppIcon } from '../components/Icons'
import { EmptyState } from '../components/States'
import { buildWhatsAppMessage, useWhatsApp, whatsAppHref } from '../components/WhatsAppOrder'
import { api } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { useAuth, useCart, usePreferences } from '../context/StoreProvider'
import { useI18n } from '../i18n'
import { errorMessage } from '../lib/errors'

const EMPTY_FORM = {
  full_name: '', email: '', phone: '', address_line1: '', address_line2: '',
  city: '', state: '', postal_code: '', country: 'Pakistan', notes: '',
}

export default function Checkout() {
  const { t, tr } = useI18n()
  const { cart, refreshCart } = useCart()
  const { user } = useAuth()
  const { currency, language, money } = usePreferences()
  const formatMoney = useFormatMoney()
  const navigate = useNavigate()

  const [form, setForm] = useState(EMPTY_FORM)
  const [paymentMethod, setPaymentMethod] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [whatsAppSubmitting, setWhatsAppSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const whatsAppUrl = useWhatsApp()

  const methods = useAsync((signal) => api.paymentMethods({ currency }, signal), [currency])

  useEffect(() => {
    if (!user) return
    setForm((current) => ({
      ...current,
      full_name: current.full_name || user.full_name || '',
      email: current.email || user.email || '',
      phone: current.phone || user.phone || '',
    }))
  }, [user])

  useEffect(() => {
    const available = methods.data?.methods || []
    setPaymentMethod((current) =>
      available.some((method) => method.key === current) ? current : available[0]?.key || '',
    )
  }, [methods.data])

  const items = cart?.items || []
  const selectedMethod = useMemo(
    () => (methods.data?.methods || []).find((method) => method.key === paymentMethod) || null,
    [methods.data, paymentMethod],
  )

  const set = (key) => (event) => {
    const { value } = event.target
    setForm((current) => ({ ...current, [key]: value }))
    setFieldErrors((current) => ({ ...current, [key]: undefined }))
  }

  const validate = () => {
    const required = ['full_name', 'email', 'phone', 'address_line1', 'city', 'country']
    const errors = {}
    required.forEach((key) => {
      if (!form[key]?.trim()) errors[key] = t('common.required')
    })
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = t('common.invalidEmail')
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const submit = async (event) => {
    event.preventDefault()
    setError(null)
    if (!validate()) return
    setSubmitting(true)
    try {
      // Only the customer's details, chosen currency and payment method are sent.
      // Every amount is recalculated by Django from the database.
      const order = await api.checkout({
        ...form,
        currency,
        language,
        payment_method: paymentMethod || '',
      })
      await refreshCart()
      navigate(`/order/${order.order_number}${order.guest_token ? `?token=${order.guest_token}` : ''}`, {
        state: { order },
      })
    } catch (checkoutError) {
      setError(checkoutError)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSubmitting(false)
    }
  }

  /**
   * WhatsApp checkout: Django records a real order marked `source=whatsapp`
   * and left Pending until the owner confirms it by message. Nothing is
   * treated as paid, and the totals still come from the server.
   */
  const submitViaWhatsApp = async () => {
    setError(null)
    if (!validate()) return
    // The tab must be opened inside the click handler or the browser blocks it.
    const tab = window.open('', '_blank')
    setWhatsAppSubmitting(true)
    try {
      const order = await api.checkout({
        ...form,
        currency,
        language,
        payment_method: '',
        source: 'whatsapp',
      })
      const message = buildWhatsAppMessage({
        lines: order.items.map((item) => ({
          name: item.product_name,
          variant: item.variant_name || null,
          colour: item.color_name || null,
          quantity: item.quantity,
          price: { amount_usd: item.total_price_usd },
        })),
        totals: {
          subtotal: { amount_usd: order.subtotal_usd },
          total: { amount_usd: order.total_usd },
        },
        customer: {
          name: order.full_name,
          phone: order.phone,
          address: [order.address_line1, order.address_line2, order.city, order.country]
            .filter(Boolean)
            .join(', '),
          notes: order.notes,
        },
        t,
        money,
      })
      const href = whatsAppHref(whatsAppUrl, `${t('order.number')}: ${order.order_number}\n\n${message}`)
      if (tab) tab.location.href = href
      else window.open(href, '_blank', 'noopener')
      await refreshCart()
      navigate(`/order/${order.order_number}${order.guest_token ? `?token=${order.guest_token}` : ''}`, {
        state: { order },
      })
    } catch (whatsAppError) {
      tab?.close()
      setError(whatsAppError)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setWhatsAppSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="page container">
        <h1 className="page__title">{t('checkout.title')}</h1>
        <EmptyState
          message={t('cart.empty')}
          action={
            <Link className="pill-button pill-button--dark" to="/shop">
              {t('cart.emptyAction')}
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="page container checkout-page">
      <h1 className="page__title">{t('checkout.title')}</h1>
      {error && <p className="form-error">{errorMessage(error, t)}</p>}

      <form className="checkout-page__layout" onSubmit={submit} noValidate>
        <div className="checkout-page__form">
          <section className="checkout-block">
            <h2 className="checkout-block__title">{t('checkout.customerInformation')}</h2>
            <div className="form-grid">
              <Field id="full_name" label={t('checkout.fullName')} value={form.full_name}
                     onChange={set('full_name')} error={fieldErrors.full_name} autoComplete="name" required full />
              <Field id="email" label={t('checkout.email')} type="email" value={form.email}
                     onChange={set('email')} error={fieldErrors.email} autoComplete="email" required />
              <Field id="phone" label={t('checkout.phone')} type="tel" value={form.phone}
                     onChange={set('phone')} error={fieldErrors.phone} autoComplete="tel" required />
            </div>
            {!user && <p className="checkout-block__note">{t('auth.guestCheckoutNote')}</p>}
          </section>

          <section className="checkout-block">
            <h2 className="checkout-block__title">{t('checkout.shippingAddress')}</h2>
            <div className="form-grid">
              <Field id="address_line1" label={t('checkout.address')} value={form.address_line1}
                     onChange={set('address_line1')} error={fieldErrors.address_line1}
                     autoComplete="address-line1" required full />
              <Field id="address_line2" label={t('checkout.address2')} value={form.address_line2}
                     onChange={set('address_line2')} autoComplete="address-line2" full />
              <Field id="city" label={t('checkout.city')} value={form.city} onChange={set('city')}
                     error={fieldErrors.city} autoComplete="address-level2" required />
              <Field id="state" label={t('checkout.state')} value={form.state} onChange={set('state')}
                     autoComplete="address-level1" />
              <Field id="postal_code" label={t('checkout.postalCode')} value={form.postal_code}
                     onChange={set('postal_code')} autoComplete="postal-code" />
              <Field id="country" label={t('checkout.country')} value={form.country} onChange={set('country')}
                     error={fieldErrors.country} autoComplete="country-name" required />
              <label className="field field--full">
                <span className="field__label">{t('checkout.notes')}</span>
                <textarea value={form.notes} onChange={set('notes')} placeholder={t('checkout.notesPlaceholder')} />
              </label>
            </div>
          </section>

          <section className="checkout-block">
            <h2 className="checkout-block__title">{t('checkout.paymentMethod')}</h2>
            <p className="checkout-block__note">{t('checkout.payingIn', { currency })}</p>
            {methods.loading && <p className="inline-spinner">{t('common.loading')}</p>}
            {!methods.loading && (methods.data?.methods || []).length === 0 && (
              <p className="form-error">{t('checkout.noPaymentMethods')}</p>
            )}
            <div className="payment-methods">
              {(methods.data?.methods || []).map((method) => (
                <label className={`payment-method ${paymentMethod === method.key ? 'is-selected' : ''}`} key={method.key}>
                  <input
                    type="radio"
                    name="payment_method"
                    value={method.key}
                    checked={paymentMethod === method.key}
                    onChange={() => setPaymentMethod(method.key)}
                  />
                  <span className="payment-method__body">
                    <span className="payment-method__label">{tr(method, 'label')}</span>
                    <span className="payment-method__description">{tr(method, 'description')}</span>
                    {method.is_sandbox && (
                      <span className="payment-method__sandbox">{t('checkout.sandboxNotice')}</span>
                    )}
                  </span>
                </label>
              ))}
            </div>
            {selectedMethod?.instructions && (
              <p className="checkout-block__note">{tr(selectedMethod, 'instructions')}</p>
            )}
          </section>
        </div>

        <aside className="order-summary order-summary--sticky">
          <h2 className="order-summary__title">{t('checkout.orderSummary')}</h2>
          <ul className="order-summary__items">
            {items.map((item) => (
              <li key={item.id}>
                <span className="order-summary__item-media">
                  {item.product.image && <img src={item.product.image} alt="" loading="lazy" />}
                  <span className="order-summary__item-count">{item.quantity}</span>
                </span>
                <span className="order-summary__item-text">
                  <span>{tr(item.product, 'name')}</span>
                  <span className="order-summary__item-meta">
                    {[item.variant && tr(item.variant, 'name'), item.color && tr(item.color, 'name')]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
                <span>{formatMoney(item.line_total)}</span>
              </li>
            ))}
          </ul>

          <dl className="order-summary__rows">
            <div>
              <dt>{t('cart.subtotal')}</dt>
              <dd>{formatMoney(cart.totals.subtotal)}</dd>
            </div>
            <div>
              <dt>{t('cart.shipping')}</dt>
              <dd>
                {Number(cart.totals.shipping.amount_usd) === 0
                  ? t('cart.freeShipping')
                  : formatMoney(cart.totals.shipping)}
              </dd>
            </div>
            <div className="order-summary__total">
              <dt>{t('cart.total')}</dt>
              <dd>{formatMoney(cart.totals.total)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            className="pill-button pill-button--dark pill-button--block pill-button--tall"
            disabled={submitting || cart.has_issues}
          >
            {submitting ? t('checkout.placing') : t('checkout.placeOrder')}
          </button>

          {whatsAppUrl && (
            <>
              <button
                type="button"
                className="pill-button pill-button--outline pill-button--block whatsapp-button order-summary__whatsapp"
                onClick={submitViaWhatsApp}
                disabled={whatsAppSubmitting || submitting || cart.has_issues}
              >
                <WhatsAppIcon width={15} height={15} />
                <span>{whatsAppSubmitting ? t('checkout.placing') : t('whatsapp.button')}</span>
              </button>
              <p className="order-summary__hint">{t('whatsapp.hint')}</p>
            </>
          )}

          <Link className="link-button order-summary__continue" to="/cart">
            {t('checkout.backToCart')}
          </Link>
        </aside>
      </form>
    </div>
  )
}

function Field({ id, label, value, onChange, error, type = 'text', required, full, autoComplete }) {
  return (
    <div className={`field ${full ? 'field--full' : ''} ${error ? 'has-error' : ''}`}>
      <label className="field__label" htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p className="field__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}
