import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getClientByEmail } from '../lib/clients'

// Vincula el usuario logueado (Supabase Auth) con su ficha en la tabla `clients`
// buscando por email — no asumimos que auth.users.id === clients.id.
//
// Devuelve también `refresh()` para volver a pedir la ficha sin recargar la página.
export function useClientProfile() {
  // Si AuthContext expone `loading` (sesión restaurándose), se respeta;
  // si no lo expone, queda undefined y todo funciona como antes.
  const { user, loading: authLoading } = useAuth()
  const email = user?.email

  const [client, setClient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const refresh = useCallback(() => setReloadKey((k) => k + 1), [])

  useEffect(() => {
    // Mientras Supabase recupera la sesión, seguimos "cargando"
    if (authLoading) {
      setLoading(true)
      return
    }

    // Sin usuario (o tras cerrar sesión): no debe quedar la ficha anterior
    if (!email) {
      setClient(null)
      setError(null)
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)

    getClientByEmail(email)
      .then(({ client, error }) => {
        if (!active) return
        setClient(client)
        setError(error)
      })
      .catch((err) => {
        // Sin conexión o fallo inesperado: antes se quedaba cargando para siempre
        if (!active) return
        setClient(null)
        setError({ message: err?.message || 'No se pudo cargar tu ficha. Revisa tu conexión.' })
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [email, authLoading, reloadKey])

  return { client, loading, error, refresh }
}
