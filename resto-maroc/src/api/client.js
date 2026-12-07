// Client HTTP unique. Tous les modules API passent par cette fonction :
// baseURL de la gateway, JWT, erreurs homogènes, gestion du 401.
import { readJSON, STORAGE_KEYS } from '../utils/storage.js'

const rawBaseUrl = import.meta.env.VITE_API_URL?.trim()
export const API_BASE_URL = (rawBaseUrl || 'http://localhost:8088').replace(/\/+$/, '')

// Le frontend utilise le backend par défaut. Le mode démo doit être activé
// explicitement avec VITE_USE_MOCK=true.
export const USE_MOCK =
  String(import.meta.env.VITE_USE_MOCK ?? 'false').toLowerCase() === 'true'

const REQUEST_TIMEOUT_MS = 15_000

export class ApiError extends Error {
  constructor(message, { status = 0, payload = null, url = '', code = 'API_ERROR' } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
    this.url = url
    this.code = code
  }
}

function extractErrorMessage(payload, fallback) {
  if (!payload) return fallback
  if (typeof payload === 'string') return payload
  if (payload.details) {
    const details = Array.isArray(payload.details)
      ? payload.details.join(' ')
      : String(payload.details)
    return `${payload.error || payload.message || fallback} ${details}`.trim()
  }
  return payload.error || payload.message || payload.detail || fallback
}

function dispatchUnauthorized() {
  window.dispatchEvent(new CustomEvent('dartabkha:unauthorized'))
}

export async function apiRequest(
  path,
  {
    method = 'GET',
    body,
    headers = {},
    signal,
    auth = true,
    redirectOn401 = true,
  } = {},
) {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
  const session = readJSON(STORAGE_KEYS.session, null)

  if (auth && session?.token && session.expiresAt && session.expiresAt <= Date.now()) {
    if (redirectOn401) dispatchUnauthorized()
    throw new ApiError('Votre session a expiré.', {
      status: 401,
      url,
      code: 'SESSION_EXPIRED',
    })
  }

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort('timeout'), REQUEST_TIMEOUT_MS)
  let onExternalAbort

  if (signal) {
    if (signal.aborted) controller.abort()
    else {
      onExternalAbort = () => controller.abort()
      signal.addEventListener('abort', onExternalAbort, { once: true })
    }
  }

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  }

  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders['Content-Type'] = 'application/json'
  }

  if (auth && session?.token) {
    requestHeaders.Authorization = `Bearer ${session.token}`
  }

  let response
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
      signal: controller.signal,
      credentials: 'same-origin',
    })
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new ApiError(
        'La passerelle met trop de temps à répondre. Vérifiez le backend ou utilisez le mode démo.',
        { status: 0, url, code: 'TIMEOUT' },
      )
    }
    throw new ApiError(
      `Impossible de joindre l’API Gateway (${API_BASE_URL}). Vérifiez que le backend est démarré ou activez VITE_USE_MOCK=true.`,
      { status: 0, url, code: 'NETWORK_ERROR' },
    )
  } finally {
    window.clearTimeout(timeout)
    if (signal && onExternalAbort) signal.removeEventListener('abort', onExternalAbort)
  }

  const contentType = response.headers.get('content-type') || ''
  let payload = null

  if (response.status !== 204 && response.status !== 205) {
    const text = await response.text()
    if (text) {
      if (contentType.includes('application/json')) {
        try {
          payload = JSON.parse(text)
        } catch {
          payload = text
        }
      } else {
        payload = text
      }
    }
  }

  if (!response.ok) {
    if (response.status === 401) {
      if (redirectOn401 && auth) dispatchUnauthorized()
      throw new ApiError(
        'Votre session a expiré. Reconnectez-vous pour continuer.',
        { status: 401, payload, url, code: 'UNAUTHORIZED' },
      )
    }

    const fallback =
      response.status === 403
        ? 'Accès refusé.'
        : response.status === 404
          ? 'La ressource demandée est introuvable.'
          : response.status >= 500
            ? 'Le service est momentanément indisponible.'
            : 'La requête n’a pas pu être traitée.'

    throw new ApiError(extractErrorMessage(payload, fallback), {
      status: response.status,
      payload,
      url,
      code: response.status >= 500 ? 'SERVER_ERROR' : 'REQUEST_ERROR',
    })
  }

  return payload
}

// Petit délai pour rendre les états de chargement perceptibles en démo.
export function mockDelay(ms = 280) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function mockError(message, status = 400) {
  return new ApiError(message, { status, code: 'MOCK_ERROR' })
}
