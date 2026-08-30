import { createContext, useCallback, useContext, useMemo } from 'react'
import en from './en'
import ur from './ur'

export const DICTIONARIES = { en, ur }
export const LANGUAGES = [en.meta, ur.meta]

const I18nContext = createContext(null)

function lookup(dictionary, path) {
  return path.split('.').reduce((node, key) => (node == null ? undefined : node[key]), dictionary)
}

function interpolate(template, values) {
  if (typeof template !== 'string' || !values) return template
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match,
  )
}

export function I18nProvider({ language, children }) {
  const dictionary = DICTIONARIES[language] || en

  const t = useCallback(
    (path, values) => {
      const value = lookup(dictionary, path)
      if (value === undefined) {
        const fallback = lookup(en, path)
        return interpolate(fallback === undefined ? path : fallback, values)
      }
      return interpolate(value, values)
    },
    [dictionary],
  )

  /** Pick the translated field off an API object: `tr(product, 'name')`. */
  const tr = useCallback(
    (record, field) => {
      if (!record) return ''
      if (language === 'ur') {
        const urdu = record[`${field}_ur`]
        if (typeof urdu === 'string' && urdu.trim()) return urdu
      }
      return record[field] || ''
    },
    [language],
  )

  const value = useMemo(
    () => ({ t, tr, language, dir: dictionary.meta.dir, meta: dictionary.meta }),
    [t, tr, language, dictionary],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used inside I18nProvider')
  return context
}
