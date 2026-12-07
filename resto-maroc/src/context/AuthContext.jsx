import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import * as authApi from '../api/auth.js'
import { USE_MOCK } from '../api/client.js'
import { readJSON, writeJSON, removeKey, STORAGE_KEYS } from '../utils/storage.js'

const AuthContext = createContext(null)

function isSessionUsable(session) {
  return Boolean(
    session?.token &&
      session?.userId &&
      (!session.expiresAt || session.expiresAt > Date.now()),
  )
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = readJSON(STORAGE_KEYS.session, null)
    return isSessionUsable(stored) ? stored : null
  })
  const navigate = useNavigate()
  const location = useLocation()
  const redirectingRef = useRef(false)

  const persist = useCallback((session) => {
    writeJSON(STORAGE_KEYS.session, session)
    setUser(session)
    redirectingRef.current = false
  }, [])

  const logout = useCallback(
    ({ redirect = false } = {}) => {
      removeKey(STORAGE_KEYS.session)
      setUser(null)
      if (redirect) navigate('/', { replace: true })
    },
    [navigate],
  )

  const login = useCallback(
    async (credentials) => {
      const session = await authApi.login(credentials)
      persist(session)
      return session
    },
    [persist],
  )

  const register = useCallback(
    async (payload) => {
      const session = await authApi.register(payload)
      persist(session)
      return session
    },
    [persist],
  )

  const sessionExpiredRedirect = useCallback(() => {
    if (redirectingRef.current) return
    redirectingRef.current = true
    removeKey(STORAGE_KEYS.session)
    setUser(null)

    const currentPath = `${window.location.pathname}${window.location.search}`
    if (!currentPath.startsWith('/connexion')) {
      const redirect = encodeURIComponent(currentPath)
      navigate(`/connexion?redirect=${redirect}&reason=session-expired`, {
        replace: true,
      })
    }
  }, [navigate])

  // Toutes les réponses 401 du client fetch déclenchent cet événement.
  useEffect(() => {
    const onUnauthorized = () => sessionExpiredRedirect()
    window.addEventListener('dartabkha:unauthorized', onUnauthorized)
    return () => window.removeEventListener('dartabkha:unauthorized', onUnauthorized)
  }, [sessionExpiredRedirect])

  // Vérification proactive de l'expiration du JWT + synchronisation entre onglets.
  useEffect(() => {
    if (!user) return undefined

    const checkExpiration = () => {
      if (!isSessionUsable(user)) sessionExpiredRedirect()
    }
    checkExpiration()
    const timer = window.setInterval(checkExpiration, 30_000)

    const onFocus = () => checkExpiration()
    const onStorage = (event) => {
      if (event.key !== STORAGE_KEYS.session) return
      const stored = readJSON(STORAGE_KEYS.session, null)
      if (!isSessionUsable(stored)) {
        setUser(null)
        if (location.pathname !== '/connexion') {
          navigate('/connexion?reason=session-expired', { replace: true })
        }
      }
    }

    window.addEventListener('focus', onFocus)
    window.addEventListener('storage', onStorage)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('storage', onStorage)
    }
  }, [user, sessionExpiredRedirect, navigate, location.pathname])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading: false,
      login,
      register,
      logout,
      demoMode: USE_MOCK,
    }),
    [user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth doit être utilisé dans AuthProvider.')
  return context
}
