import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { PageLoader } from './ui/States.jsx'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(`${location.pathname}${location.search}`)
    return (
      <Navigate
        to={`/connexion?redirect=${redirect}&reason=login-required`}
        replace
      />
    )
  }

  return children
}

export function AuthGate({ children }) {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) return <PageLoader fullPage />
  return children
}
