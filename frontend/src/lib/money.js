/**
 * Display-side currency formatting.
 *
 * Every price from the API carries `amount_usd`, the base-currency figure.
 * The display value is derived from it with the rate Django publishes, so
 * switching currency never needs a refetch - and the server still recomputes
 * every charged amount independently at checkout.
 */
const FORMATTERS = new Map()

export const CURRENCY_META = {
  USD: { code: 'USD', symbol: '$', decimals: 2 },
  PKR: { code: 'PKR', symbol: '₨', decimals: 0 },
}

function formatter(locale, decimals) {
  const key = `${locale}:${decimals}`
  if (!FORMATTERS.has(key)) {
    FORMATTERS.set(
      key,
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    )
  }
  return FORMATTERS.get(key)
}

export function convertFromUsd(amountUsd, currency, rate) {
  const value = Number(amountUsd)
  if (!Number.isFinite(value)) return 0
  const meta = CURRENCY_META[currency] || CURRENCY_META.USD
  const factor = 10 ** meta.decimals
  return Math.round(value * Number(rate || 1) * factor) / factor
}

export function formatMoney(amountUsd, { currency = 'USD', rate = 1 } = {}) {
  const meta = CURRENCY_META[currency] || CURRENCY_META.USD
  const value = convertFromUsd(amountUsd, currency, rate)
  // Whole amounts lose their trailing zeros, as on the reference cards ($595).
  const decimals = Number.isInteger(value) ? 0 : meta.decimals
  // Prices stay in Western digits in both languages so they read identically.
  const digits = formatter('en-US', decimals).format(value)
  if (currency === 'PKR') return `${meta.code} ${digits}`
  return `${meta.symbol}${digits}`
}

/** Accepts either a money payload from the API or a plain USD number. */
export function usdOf(money) {
  if (money == null) return null
  if (typeof money === 'object') return Number(money.amount_usd)
  const value = Number(money)
  return Number.isFinite(value) ? value : null
}
