import { WhatsAppIcon } from './Icons'
import { useConfig, usePreferences } from '../context/StoreProvider'
import { useI18n } from '../i18n'
import { formatMoney, usdOf } from '../lib/money'

/**
 * Builds the WhatsApp order message in the customer's language and currency and
 * opens the owner-configured link with it pre-filled.
 *
 * The link itself is never hard-coded: it comes from Django (SiteSettings /
 * WHATSAPP_ORDER_URL). Until the owner supplies one, the button is not shown.
 */
export function buildWhatsAppMessage({ lines, totals, customer, t, money }) {
  const price = (value) => {
    const usd = usdOf(value)
    return usd === null ? '' : formatMoney(usd, money)
  }

  const parts = [t('whatsapp.greeting'), '']

  lines.forEach((line) => {
    parts.push(line.name)
    if (line.variant) parts.push(`${t('whatsapp.variantLabel')}: ${line.variant}`)
    if (line.colour) parts.push(`${t('whatsapp.colour')}: ${line.colour}`)
    parts.push(`${t('whatsapp.quantity')}: ${line.quantity}`)
    if (line.price != null) parts.push(`${t('whatsapp.price')}: ${price(line.price)}`)
    parts.push('')
  })

  if (totals?.subtotal != null) parts.push(`${t('whatsapp.subtotal')}: ${price(totals.subtotal)}`)
  if (totals?.shipping != null) {
    const shippingUsd = usdOf(totals.shipping)
    parts.push(
      `${t('whatsapp.shipping')}: ${shippingUsd ? price(totals.shipping) : t('cart.freeShipping')}`,
    )
  }
  if (totals?.total != null) parts.push(`${t('whatsapp.total')}: ${price(totals.total)}`)

  if (customer?.name || customer?.phone || customer?.address || customer?.notes) parts.push('')
  if (customer?.name) parts.push(`${t('whatsapp.customerName')}: ${customer.name}`)
  if (customer?.phone) parts.push(`${t('whatsapp.phone')}: ${customer.phone}`)
  if (customer?.address) parts.push(`${t('whatsapp.address')}: ${customer.address}`)
  if (customer?.notes) parts.push(`${t('whatsapp.notes')}: ${customer.notes}`)

  return parts.join('\n').trim()
}

export function whatsAppHref(baseUrl, message) {
  if (!baseUrl) return null
  try {
    const url = new URL(baseUrl)
    url.searchParams.set('text', message)
    return url.toString()
  } catch {
    const separator = baseUrl.includes('?') ? '&' : '?'
    return `${baseUrl}${separator}text=${encodeURIComponent(message)}`
  }
}

/** Reads the owner's configured WhatsApp link, or null when none is set yet. */
export function useWhatsApp() {
  const { config } = useConfig()
  const whatsapp = config.whatsapp || {}
  return whatsapp.enabled && whatsapp.url ? whatsapp.url : null
}

export function WhatsAppOrderButton({ lines = [], totals = null, customer = null, variant = 'outline', className = '' }) {
  const { t } = useI18n()
  const { config } = useConfig()
  const { money } = usePreferences()

  const whatsapp = config.whatsapp || {}
  if (!whatsapp.enabled || !whatsapp.url || lines.length === 0) return null

  const message = buildWhatsAppMessage({ lines, totals, customer, t, money })
  const href = whatsAppHref(whatsapp.url, message)
  if (!href) return null

  return (
    <a
      className={`pill-button pill-button--${variant} whatsapp-button ${className}`}
      href={href}
      target="_blank"
      rel="noreferrer noopener"
    >
      <WhatsAppIcon width={15} height={15} />
      <span>{t('whatsapp.button')}</span>
    </a>
  )
}
