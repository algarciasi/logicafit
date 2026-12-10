import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import RouteLoader from './RouteLoader'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <RouteLoader />
  }

  if (!user) {
    // Guardamos a dónde quería ir: tras iniciar sesión, Login le devuelve ahí
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}
