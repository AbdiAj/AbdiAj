import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError, api, ensureCsrf } from '../api/client'
import { I18nProvider } from '../i18n'

const PreferencesContext = createContext(null)
const ConfigContext = createContext(null)
const AuthContext = createContext(null)
const CartContext = createContext(null)
const FavoritesContext = createContext(null)
const ToastContext = createContext(null)

const LANG_KEY = 'bogo.language'
const CURRENCY_KEY = 'bogo.currency'

const FALLBACK_CONFIG = {
  base_currency: 'USD',
  default_currency: 'USD',
  currencies: [{ code: 'USD', symbol: '$', decimals: 2, rate_from_usd: '1' }],
  languages: [
    { code: 'en', label: 'EN', dir: 'ltr' },
    { code: 'ur', label: 'اردو', dir: 'rtl' },
  ],
  shipping: { flat_usd: '0.00', free_threshold_usd: '0.00' },
  whatsapp: { enabled: false, url: '' },
  contact: {},
  max_quantity_per_item: 10,
}

function readStored(key, allowed, fallback) {
  try {
    const value = window.localStorage.getItem(key)
    return allowed.includes(value) ? value : fallback
  } catch {
    return fallback
  }
}

function store(key, value) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* private browsing - preference simply will not persist */
  }
}

export function StoreProvider({ children }) {
  // Language and currency are deliberately independent preferences.
  const [language, setLanguageState] = useState(() => readStored(LANG_KEY, ['en', 'ur'], 'en'))
  const [currency, setCurrencyState] = useState(() => readStored(CURRENCY_KEY, ['USD', 'PKR'], 'USD'))

  const [config, setConfig] = useState(FALLBACK_CONFIG)
  const [configReady, setConfigReady] = useState(false)
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [cart, setCart] = useState(null)
  const [cartBusy, setCartBusy] = useState(false)
  const [favoriteIds, setFavoriteIds] = useState(() => new Set())
  const [toasts, setToasts] = useState([])
  const toastId = useRef(0)

  const dir = language === 'ur' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = dir
  }, [language, dir])

  const setLanguage = useCallback((next) => {
    setLanguageState(next)
    store(LANG_KEY, next)
  }, [])

  const setCurrency = useCallback((next) => {
    setCurrencyState(next)
    store(CURRENCY_KEY, next)
  }, [])

  // ------------------------------------------------------------------ toasts
  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const pushToast = useCallback(
    (message, tone = 'info') => {
      toastId.current += 1
      const id = toastId.current
      setToasts((current) => [...current, { id, message, tone }])
      window.setTimeout(() => dismissToast(id), 4200)
      return id
    },
    [dismissToast],
  )

  // ------------------------------------------------------------------ config
  useEffect(() => {
    let cancelled = false
    ensureCsrf().catch(() => {})
    api
      .config()
      .then((data) => {
        if (cancelled || !data) return
        setConfig(data)
        const codes = data.currencies.map((entry) => entry.code)
        setCurrencyState((current) => {
          if (codes.includes(current)) return current
          const fallback = codes.includes(data.default_currency) ? data.default_currency : codes[0]
          store(CURRENCY_KEY, fallback)
          return fallback
        })
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setConfigReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const rate = useMemo(() => {
    const entry = config.currencies.find((item) => item.code === currency)
    return entry ? Number(entry.rate_from_usd) : 1
  }, [config, currency])

  const money = useMemo(() => ({ currency, rate, language }), [currency, rate, language])

  // -------------------------------------------------------------------- auth
  const refreshFavorites = useCallback(async (signedIn) => {
    if (!signedIn) {
      setFavoriteIds(new Set())
      return
    }
    try {
      const data = await api.favorites({ currency: 'USD' })
      setFavoriteIds(new Set(data.product_ids || []))
    } catch {
      setFavoriteIds(new Set())
    }
  }, [])

  const refreshCart = useCallback(async () => {
    try {
      const data = await api.cart({ currency: 'USD' })
      setCart(data)
      return data
    } catch {
      return null
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    api
      .session()
      .then((data) => {
        if (cancelled) return
        setUser(data?.user || null)
        refreshFavorites(Boolean(data?.authenticated))
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setAuthReady(true)
      })
    refreshCart()
    return () => {
      cancelled = true
    }
  }, [refreshCart, refreshFavorites])

  const login = useCallback(
    async (credentials) => {
      const profile = await api.login(credentials)
      setUser(profile)
      await Promise.all([refreshCart(), refreshFavorites(true)])
      return profile
    },
    [refreshCart, refreshFavorites],
  )

  const register = useCallback(
    async (details) => {
      const profile = await api.register(details)
      setUser(profile)
      await Promise.all([refreshCart(), refreshFavorites(true)])
      return profile
    },
    [refreshCart, refreshFavorites],
  )

  const logout = useCallback(async () => {
    await api.logout()
    setUser(null)
    setFavoriteIds(new Set())
    await refreshCart()
  }, [refreshCart])

  const updateProfile = useCallback(async (details) => {
    const profile = await api.updateProfile(details)
    setUser(profile)
    return profile
  }, [])

  // -------------------------------------------------------------------- cart
  const runCartAction = useCallback(
    async (action) => {
      setCartBusy(true)
      try {
        const data = await action()
        setCart(data)
        return data
      } finally {
        setCartBusy(false)
      }
    },
    [],
  )

  const addToCart = useCallback(
    (payload) => runCartAction(() => api.addToCart(payload, { currency: 'USD' })),
    [runCartAction],
  )
  const updateCartItem = useCallback(
    (id, quantity) => runCartAction(() => api.updateCartItem(id, { quantity }, { currency: 'USD' })),
    [runCartAction],
  )
  const removeCartItem = useCallback(
    (id) => runCartAction(() => api.removeCartItem(id, { currency: 'USD' })),
    [runCartAction],
  )
  const clearCart = useCallback(
    () => runCartAction(() => api.clearCart({ currency: 'USD' })),
    [runCartAction],
  )

  // --------------------------------------------------------------- favorites
  const toggleFavorite = useCallback(
    async (productId) => {
      if (!user) throw new ApiError('Sign in required', { code: 'authentication_required', status: 401 })
      const result = await api.toggleFavorite(productId)
      setFavoriteIds((current) => {
        const next = new Set(current)
        if (result.is_favorite) next.add(productId)
        else next.delete(productId)
        return next
      })
      return result.is_favorite
    },
    [user],
  )

  // ------------------------------------------------------------------ values
  const preferencesValue = useMemo(
    () => ({ language, currency, setLanguage, setCurrency, dir, money, rate }),
    [language, currency, setLanguage, setCurrency, dir, money, rate],
  )
  const configValue = useMemo(() => ({ config, configReady }), [config, configReady])
  const authValue = useMemo(
    () => ({ user, authReady, login, register, logout, updateProfile }),
    [user, authReady, login, register, logout, updateProfile],
  )
  const cartValue = useMemo(
    () => ({ cart, cartBusy, refreshCart, addToCart, updateCartItem, removeCartItem, clearCart }),
    [cart, cartBusy, refreshCart, addToCart, updateCartItem, removeCartItem, clearCart],
  )
  const favoritesValue = useMemo(
    () => ({ favoriteIds, toggleFavorite, refreshFavorites }),
    [favoriteIds, toggleFavorite, refreshFavorites],
  )
  const toastValue = useMemo(() => ({ toasts, pushToast, dismissToast }), [toasts, pushToast, dismissToast])

  return (
    <PreferencesContext.Provider value={preferencesValue}>
      <I18nProvider language={language}>
        <ConfigContext.Provider value={configValue}>
          <AuthContext.Provider value={authValue}>
            <CartContext.Provider value={cartValue}>
              <FavoritesContext.Provider value={favoritesValue}>
                <ToastContext.Provider value={toastValue}>{children}</ToastContext.Provider>
              </FavoritesContext.Provider>
            </CartContext.Provider>
          </AuthContext.Provider>
        </ConfigContext.Provider>
      </I18nProvider>
    </PreferencesContext.Provider>
  )
}

function useRequired(context, name) {
  const value = useContext(context)
  if (!value) throw new Error(`${name} must be used inside StoreProvider`)
  return value
}

export const usePreferences = () => useRequired(PreferencesContext, 'usePreferences')
export const useConfig = () => useRequired(ConfigContext, 'useConfig')
export const useAuth = () => useRequired(AuthContext, 'useAuth')
export const useCart = () => useRequired(CartContext, 'useCart')
export const useFavorites = () => useRequired(FavoritesContext, 'useFavorites')
export const useToast = () => useRequired(ToastContext, 'useToast')
