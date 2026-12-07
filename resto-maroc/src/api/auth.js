// Service utilisateur (via la gateway) : POST /api/auth/login et /register.
// Le service renvoie { token, userId, role }. L'email et l'expiration sont
// complétés depuis le JWT ou la requête.
import { ApiError, apiRequest, mockDelay, mockError, USE_MOCK } from './client.js'
import { readJSON, writeJSON, STORAGE_KEYS } from '../utils/storage.js'

const DEMO_ACCOUNT = {
  email: 'client@dartabkha.ma',
  password: 'saveurs123',
  passwordHash: '03e4c3c4e195e6eb050eda57ba3f4d36c053ea3a463a8594aa2ec8a661774bad',
  userId: '00000000-0000-0000-0000-000000000010',
  role: 'CLIENT',
}

function decodeJwtPayload(token) {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join(''),
    )
    return JSON.parse(json)
  } catch {
    return null
  }
}

function normalizeSession(payload, email) {
  const token = payload?.token || payload?.accessToken || payload?.jwt
  if (!token) throw new ApiError('Réponse d’authentification invalide.', { status: 500 })

  const jwtPayload = decodeJwtPayload(token)
  const userId = payload.userId || payload.user?.id || jwtPayload?.userId || jwtPayload?.sub
  const role = payload.role || payload.user?.role || jwtPayload?.role || 'CLIENT'
  const resolvedEmail = payload.email || payload.user?.email || jwtPayload?.email || email
  const expiresAt = jwtPayload?.exp ? jwtPayload.exp * 1000 : Date.now() + 24 * 60 * 60 * 1000

  return {
    token,
    userId: userId ? String(userId) : '',
    role,
    email: resolvedEmail,
    expiresAt,
  }
}

function mockSession(user) {
  // Jeton factice lisible uniquement par le mode démo. Il n'est jamais envoyé
  // à un vrai backend puisque les appels API mock ne quittent pas le navigateur.
  const payload = window.btoa(
    JSON.stringify({
      sub: user.userId,
      email: user.email,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
    }),
  )
  return {
    token: `demo.${payload}.signature`,
    userId: user.userId,
    role: user.role,
    email: user.email,
    expiresAt: Date.now() + 24 * 60 * 60 * 1000,
  }
}

function getDemoUsers() {
  const stored = readJSON(STORAGE_KEYS.mockUsers, null)
  if (Array.isArray(stored) && stored.length > 0) return stored
  const seeded = [
    {
      email: DEMO_ACCOUNT.email,
      passwordHash: DEMO_ACCOUNT.passwordHash,
      userId: DEMO_ACCOUNT.userId,
      role: DEMO_ACCOUNT.role,
    },
  ]
  writeJSON(STORAGE_KEYS.mockUsers, seeded)
  return seeded
}

// Le compte de démonstration est public (identifiants affichés dans l'UI).
// Les comptes créés localement ne conservent jamais le mot de passe en clair.
async function hashPassword(password) {
  const bytes = new TextEncoder().encode(`dartabkha-demo:${password}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

export async function login({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase()

  if (USE_MOCK) {
    await mockDelay(360)
    const user = getDemoUsers().find(
      (candidate) => candidate.email.toLowerCase() === normalizedEmail,
    )
    const passwordMatches = user
      ? user.passwordHash
        ? user.passwordHash === (await hashPassword(password))
        : user.password === password
      : false
    if (!user || !passwordMatches) {
      throw mockError('Email ou mot de passe incorrect.', 401)
    }
    return mockSession(user)
  }

  const payload = await apiRequest('/api/auth/login', {
    method: 'POST',
    auth: false,
    redirectOn401: false,
    body: { email: normalizedEmail, password },
  })
  return normalizeSession(payload, normalizedEmail)
}

export async function register({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase()

  if (USE_MOCK) {
    await mockDelay(420)
    const users = getDemoUsers()
    if (users.some((candidate) => candidate.email.toLowerCase() === normalizedEmail)) {
      throw mockError('Un compte existe déjà avec cette adresse email.', 409)
    }
    const user = {
      email: normalizedEmail,
      passwordHash: await hashPassword(password),
      userId: crypto.randomUUID(),
      role: 'CLIENT',
    }
    writeJSON(STORAGE_KEYS.mockUsers, [...users, user])
    return mockSession(user)
  }

  const payload = await apiRequest('/api/auth/register', {
    method: 'POST',
    auth: false,
    redirectOn401: false,
    body: { email: normalizedEmail, password, role: 'CLIENT' },
  })
  return normalizeSession(payload, normalizedEmail)
}

export { DEMO_ACCOUNT }
