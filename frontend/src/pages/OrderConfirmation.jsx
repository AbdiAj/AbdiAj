import { useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { ErrorState } from '../components/States'
import { api } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { useI18n } from '../i18n'
import { formatMoney } from '../lib/money'

/** Order amounts are shown exactly as they were charged, in the order's own currency. */
function orderMoney(amount, currency) {
  const value = Number(amount)
  if (!Number.isFinite(value)) return ''
  return formatMoney(value, { currency, rate: 1 })
}

export default function OrderConfirmation() {
  const { orderNumber } = useParams()
  const [params] = useSearchParams()
  const location = useLocation()
  const { t } = useI18n()
  const token = params.get('token') || undefined
  const [cancelling, setCancelling] = useState(false)

  const { data, loading, error, reload } = useAsync(
    (signal) => api.order(orderNumber, token ? { token } : undefined, signal),
    [orderNumber, token],
    { initial: location.state?.order || null },
  )

  const order = data || location.state?.order

  if (loading && !order) {
    return (
      <div className="page container">
        <span className="skeleton-line skeleton-line--title" />
        <span className="skeleton-line" />
      </div>
    )
  }

  if (error && !order) {
    return (
      <div className="page container">
        <ErrorState error={error} onRetry={reload} />
      </div>
    )
  }

  const cancel = async () => {
    setCancelling(true)
    try {
      await api.cancelOrder(order.order_number)
      reload()
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="page container order-page">
      <header className="order-page__head">
        <p className="eyebrow">{t('order.number')}: {order.order_number}</p>
        <h1 className="page__title">{t('order.confirmedTitle')}</h1>
        <p className="order-page__lede">
          {t('order.confirmedBody', { email: order.email, number: order.order_number })}
        </p>
        {order.payment?.is_sandbox && <p className="order-page__sandbox">{t('order.sandboxBadge')}</p>}
      </header>

      <div className="order-page__layout">
        <section className="order-page__items">
          <h2 className="checkout-block__title">{t('order.items')}</h2>
          <ul className="order-items">
            {order.items.map((item) => (
              <li key={item.id}>
                <span className="order-items__media">
                  {item.image_url && <img src={item.image_url} alt="" loading="lazy" />}
                </span>
                <span className="order-items__text">
                  <span className="order-items__name">{item.product_name}</span>
                  <span className="order-items__meta">
                    {[item.variant_name, item.color_name].filter(Boolean).join(' · ')}
                  </span>
                  <span className="order-items__meta">
                    {t('cart.quantity')}: {item.quantity} · {orderMoney(item.unit_price, order.currency)}
                  </span>
                </span>
                <span className="order-items__price">{orderMoney(item.total_price, order.currency)}</span>
              </li>
            ))}
          </ul>
        </section>

        <aside className="order-summary">
          <h2 className="order-summary__title">{t('checkout.orderSummary')}</h2>
          <dl className="order-summary__rows">
            <div>
              <dt>{t('order.status')}</dt>
              <dd>{t(`order.statuses.${order.status}`)}</dd>
            </div>
            <div>
              <dt>{t('order.paymentStatus')}</dt>
              <dd>{t(`order.statuses.${order.payment_status}`)}</dd>
            </div>
            <div>
              <dt>{t('cart.subtotal')}</dt>
              <dd>{orderMoney(order.subtotal, order.currency)}</dd>
            </div>
            <div>
              <dt>{t('cart.shipping')}</dt>
              <dd>
                {Number(order.shipping_amount) === 0
                  ? t('cart.freeShipping')
                  : orderMoney(order.shipping_amount, order.currency)}
              </dd>
            </div>
            <div className="order-summary__total">
              <dt>{t('cart.total')}</dt>
              <dd>{orderMoney(order.total, order.currency)}</dd>
            </div>
          </dl>

          <div className="order-page__address">
            <h3 className="field__label">{t('order.shippingTo')}</h3>
            <address>
              {order.full_name}
              <br />
              {order.address_line1}
              {order.address_line2 && (
                <>
                  <br />
                  {order.address_line2}
                </>
              )}
              <br />
              {order.city}
              {order.postal_code ? `, ${order.postal_code}` : ''}
              <br />
              {order.country}
              <br />
              {order.phone}
            </address>
          </div>

          {order.status === 'cancelled' ? (
            <p className="order-page__note">{t('order.cancelled')}</p>
          ) : (
            ['pending', 'confirmed'].includes(order.status) && (
              <button
                type="button"
                className="pill-button pill-button--outline pill-button--block"
                onClick={cancel}
                disabled={cancelling}
              >
                {cancelling ? t('order.cancelling') : t('order.cancel')}
              </button>
            )
          )}

          <Link className="pill-button pill-button--dark pill-button--block" to="/shop">
            {t('order.continueShopping')}
          </Link>
        </aside>
      </div>
    </div>
  )
}
