/**
 * Thin API client for the Django backend.
 *
 * Authentication is cookie based (Django session), so every request sends
 * credentials and every unsafe request echoes the CSRF token Django set.
 */
const BASE = import.meta.env.VITE_API_BASE_URL || '/api'

export class ApiError extends Error {
  constructor(message, { code = 'error', status = 0, details = {} } = {}) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.details = details
  }
}

export class NetworkError extends ApiError {
  constructor() {
    super('Network request failed', { code: 'network_error' })
    this.name = 'NetworkError'
  }
}

function readCookie(name) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

function buildQuery(params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    if (Array.isArray(value)) {
      if (value.length) search.set(key, value.join(','))
    } else {
      search.set(key, String(value))
    }
  })
  const query = search.toString()
  return query ? `?${query}` : ''
}

async function request(path, { method = 'GET', body, params, signal, headers = {} } = {}) {
  const url = `${BASE}${path}${buildQuery(params)}`
  const requestHeaders = { Accept: 'application/json', ...headers }
  const options = { method, credentials: 'same-origin', headers: requestHeaders, signal }

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const token = readCookie('csrftoken')
    if (token) requestHeaders['X-CSRFToken'] = token
  }

  let response
  try {
    response = await fetch(url, options)
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    throw new NetworkError()
  }

  if (response.status === 204) return null

  let payload = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null)
  }

  if (!response.ok) {
    const error = payload?.error || {}
    throw new ApiError(error.message || 'Request failed', {
      code: error.code || `http_${response.status}`,
      status: response.status,
      details: error.details || {},
    })
  }
  return payload
}

/** Django sets the CSRF cookie on this call; run it once at start-up. */
export const ensureCsrf = () => request('/csrf/')

export const api = {
  config: () => request('/config/'),

  homepage: () => request('/homepage/'),

  products: (params, signal) => request('/products/', { params, signal }),
  product: (slug, params, signal) => request(`/products/${slug}/`, { params, signal }),
  bestSellers: (params, signal) => request('/products/best-sellers/', { params, signal }),
  regularSellers: (params, signal) => request('/products/regular-sellers/', { params, signal }),
  newArrivals: (params, signal) => request('/products/new-arrivals/', { params, signal }),
  search: (params, signal) => request('/products/search/', { params, signal }),
  facets: (params, signal) => request('/products/facets/', { params, signal }),
  categories: (params, signal) => request('/categories/', { params, signal }),

  reviews: (slug, signal) => request(`/products/${slug}/reviews/`, { signal }),
  submitReview: (slug, body) => request(`/products/${slug}/reviews/`, { method: 'POST', body }),
  deleteReview: (id) => request(`/reviews/${id}/`, { method: 'DELETE' }),

  cart: (params, signal) => request('/cart/', { params, signal }),
  addToCart: (body, params) => request('/cart/items/', { method: 'POST', body, params }),
  updateCartItem: (id, body, params) => request(`/cart/items/${id}/`, { method: 'PATCH', body, params }),
  removeCartItem: (id, params) => request(`/cart/items/${id}/`, { method: 'DELETE', params }),
  clearCart: (params) => request('/cart/', { method: 'DELETE', params }),

  favorites: (params, signal) => request('/favorites/', { params, signal }),
  toggleFavorite: (productId) => request(`/favorites/${productId}/`, { method: 'POST' }),

  session: (signal) => request('/auth/session/', { signal }),
  login: (body) => request('/auth/login/', { method: 'POST', body }),
  register: (body) => request('/auth/register/', { method: 'POST', body }),
  logout: () => request('/auth/logout/', { method: 'POST' }),
  updateProfile: (body) => request('/auth/me/', { method: 'PATCH', body }),
  changePassword: (body) => request('/auth/password/', { method: 'POST', body }),

  paymentMethods: (params, signal) => request('/payment-methods/', { params, signal }),
  checkout: (body) => request('/checkout/', { method: 'POST', body }),
  orders: (params, signal) => request('/orders/', { params, signal }),
  order: (orderNumber, params, signal) => request(`/orders/${orderNumber}/`, { params, signal }),
  cancelOrder: (orderNumber) => request(`/orders/${orderNumber}/cancel/`, { method: 'POST' }),

  journal: (params, signal) => request('/journal/', { params, signal }),
  journalPost: (slug, signal) => request(`/journal/${slug}/`, { signal }),
  page: (slug, signal) => request(`/pages/${slug}/`, { signal }),
}
