// Accès localStorage robuste, y compris en navigation privée où l'écriture
// peut être refusée. Aucune donnée sensible n'est mise en cache hors session.
export const STORAGE_KEYS = {
  session: 'dartabkha.session.v2',
  cart: 'dartabkha.cart.v2',
  language: 'dartabkha.language.v1',
  mockUsers: 'dartabkha.mock.users.v2',
  mockOrders: 'dartabkha.mock.orders.v2',
  checkout: 'dartabkha.checkout.v2',
}

export function readJSON(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function readText(key, fallback = '') {
  try {
    return window.localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

export function writeText(key, value) {
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function removeKey(key) {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // no-op
  }
}
