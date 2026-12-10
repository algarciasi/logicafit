import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isAdminEmail } from '../lib/adminConfig'
import RouteLoader from './RouteLoader'

/*
  Solo decide qué pantallas se muestran. La protección real de los datos
  son las políticas RLS de Supabase.
*/
export default function ProtectedAdminRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <RouteLoader />
  }

  // Sin sesión: al login, recordando a dónde quería ir
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  // Con sesión pero sin ser admin: a su área (antes acababa en el login,
  // aunque ya estuviera dentro)
  if (!isAdminEmail(user.email)) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
