import { supabase } from './supabaseClient'

const isNativeApp = () =>
  typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.())

const THROTTLE_KEY = 'logicafit:ultima-conexion-enviada'
const THROTTLE_MS = 10 * 60 * 1000 // como mucho un aviso cada 10 min desde este dispositivo

/*
  Apunta que el cliente ha abierto su área. No hace nada si falla:
  nunca debe molestar al cliente.
*/
export async function registerConnection() {
  try {
    const last = Number(sessionStorage.getItem(THROTTLE_KEY)) || 0
    if (Date.now() - last < THROTTLE_MS) return
    sessionStorage.setItem(THROTTLE_KEY, String(Date.now()))
  } catch {
    // sin sessionStorage: se registra igualmente
  }
  const { error } = await supabase.rpc('registrar_conexion', {
    p_plataforma: isNativeApp() ? 'app' : 'web',
  })
  if (error) console.error('No se pudo registrar la conexión:', error)
}

/* ---------- Admin ---------- */

export async function listClientConnections(clientId, limit = 30) {
  const { data, error } = await supabase
    .from('conexiones')
    .select('id, plataforma, created_at')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
    .limit(limit)
  return { connections: data || [], error }
}

/* "hace 5 min", "hace 3 h", "ayer", "hace 4 días", "12 nov" */
export function timeAgo(iso) {
  if (!iso) return 'Nunca'
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.floor(diff / 60000)
  if (min < 2) return 'Ahora mismo'
  if (min < 60) return `Hace ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `Hace ${h} h`
  const d = Math.floor(h / 24)
  if (d === 1) return 'Ayer'
  if (d < 30) return `Hace ${d} días`
  return new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
}
