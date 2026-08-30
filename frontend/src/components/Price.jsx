import { usePreferences } from '../context/StoreProvider'
import { formatMoney, usdOf } from '../lib/money'

/** Renders a price in the active currency, derived from the USD base figure. */
export function Price({ value, className }) {
  const { money } = usePreferences()
  const usd = usdOf(value)
  if (usd === null) return null
  return <span className={className}>{formatMoney(usd, money)}</span>
}

/** Struck-through original price beside the current price, as on the cards. */
export function PriceGroup({ price, salePrice, size = 'card' }) {
  const { money } = usePreferences()
  const listUsd = usdOf(price)
  const saleUsd = usdOf(salePrice)
  const onSale = saleUsd !== null && listUsd !== null && saleUsd < listUsd

  return (
    <p className={`price-group price-group--${size}`}>
      {onSale && (
        <span className="price-group__was">
          <s>{formatMoney(listUsd, money)}</s>
          <span aria-hidden="true">/</span>
        </span>
      )}
      <span className="price-group__now">{formatMoney(onSale ? saleUsd : listUsd, money)}</span>
    </p>
  )
}

export function useFormatMoney() {
  const { money } = usePreferences()
  return (value) => {
    const usd = usdOf(value)
    return usd === null ? '' : formatMoney(usd, money)
  }
}
