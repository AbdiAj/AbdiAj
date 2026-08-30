import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CloseIcon } from '../components/Icons'
import { useFormatMoney } from '../components/Price'
import { EmptyState } from '../components/States'
import { WhatsAppOrderButton } from '../components/WhatsAppOrder'
import { useCart } from '../context/StoreProvider'
import { useI18n } from '../i18n'
import { errorMessage } from '../lib/errors'

export default function Cart() {
  const { t, tr } = useI18n()
  const { cart, cartBusy, updateCartItem, removeCartItem } = useCart()
  const formatMoney = useFormatMoney()
  const navigate = useNavigate()
  const [error, setError] = useState(null)

  const items = cart?.items || []

  const change = async (id, quantity) => {
    setError(null)
    try {
      await updateCartItem(id, quantity)
    } catch (updateError) {
      setError(updateError)
    }
  }

  if (items.length === 0) {
    return (
      <div className="page container">
        <h1 className="page__title">{t('cart.title')}</h1>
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

  const whatsAppLines = items.map((item) => ({
    name: tr(item.product, 'name'),
    variant: item.variant ? tr(item.variant, 'name') : null,
    colour: item.color ? tr(item.color, 'name') : null,
    quantity: item.quantity,
    price: item.line_total,
  }))

  return (
    <div className="page container cart-page">
      <header className="cart-page__head">
        <h1 className="page__title">{t('cart.title')}</h1>
        <p className="cart-page__count">
          {cart.item_count === 1 ? t('cart.itemCountOne') : t('cart.itemCount', { n: cart.item_count })}
        </p>
      </header>

      {error && <p className="form-error">{errorMessage(error, t)}</p>}

      <div className="cart-page__layout">
        <ul className="cart-lines">
          {items.map((item) => (
            <li className="cart-line" key={item.id}>
              <Link className="cart-line__media" to={`/product/${item.product.slug}`}>
                {item.product.image && (
                  <img src={item.product.image} alt={tr(item.product, 'name')} loading="lazy" />
                )}
              </Link>

              <div className="cart-line__body">
                <Link className="cart-line__name" to={`/product/${item.product.slug}`}>
                  {tr(item.product, 'name')}
                </Link>
                <p className="cart-line__meta">
                  {[item.variant && tr(item.variant, 'name'), item.color && tr(item.color, 'name')]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {item.issues.map((issue) => (
                  <p className="cart-line__issue" key={issue.code}>
                    {t(`errors.${issue.code}`) === `errors.${issue.code}` ? issue.message : t(`errors.${issue.code}`)}
                  </p>
                ))}

                <div className="cart-line__controls">
                  <div className="quantity-stepper">
                    <button
                      type="button"
                      onClick={() => change(item.id, item.quantity - 1)}
                      disabled={cartBusy || item.quantity <= 1}
                      aria-label={t('product.decrease')}
                    >
                      −
                    </button>
                    <span className="quantity-stepper__value">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => change(item.id, item.quantity + 1)}
                      disabled={cartBusy || item.quantity >= item.available_stock}
                      aria-label={t('product.increase')}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="cart-line__remove"
                    onClick={() => removeCartItem(item.id)}
                    disabled={cartBusy}
                    aria-label={t('cart.removeItem', { name: tr(item.product, 'name') })}
                  >
                    <CloseIcon width={13} height={13} />
                    <span>{t('cart.remove')}</span>
                  </button>
                </div>
              </div>

              <p className="cart-line__price">{formatMoney(item.line_total)}</p>
            </li>
          ))}
        </ul>

        <aside className="order-summary">
          <h2 className="order-summary__title">{t('checkout.orderSummary')}</h2>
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
            type="button"
            className="pill-button pill-button--dark pill-button--block pill-button--tall"
            onClick={() => navigate('/checkout')}
            disabled={cartBusy}
          >
            {t('cart.checkout')}
          </button>

          <WhatsAppOrderButton
            lines={whatsAppLines}
            totals={{
              subtotal: cart.totals.subtotal,
              shipping: cart.totals.shipping,
              total: cart.totals.total,
            }}
            variant="outline"
            className="pill-button--block order-summary__whatsapp"
          />

          <Link className="link-button order-summary__continue" to="/shop">
            {t('cart.continueShopping')}
          </Link>
        </aside>
      </div>
    </div>
  )
}
