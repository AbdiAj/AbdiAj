/** Maps an ApiError onto a translated, human-readable message. */
export function errorMessage(error, t) {
  if (!error) return ''
  if (error.code === 'network_error') return t('common.networkError')
  const key = `errors.${error.code}`
  const translated = t(key)
  return translated === key ? error.message || t('common.error') : translated
}
