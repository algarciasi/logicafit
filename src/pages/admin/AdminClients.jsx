import { useMemo, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { listClients, updateClientStatus } from '../../lib/clients'
import { formatObjetivo } from '../../lib/formatObjetivo'
import Reveal from '../../components/ui/Reveal'
import CountUp from '../../components/ui/CountUp'
import Toast, { useToast } from '../../components/ui/Toast'
import ClientAvatar from '../../components/admin/ClientAvatar'
import PendingCheckins from '../../components/admin/PendingCheckins'
import DownloadsStats from '../../components/admin/DownloadsStats'
import { timeAgo } from '../../lib/conexiones'

const STATUS_OPTIONS = [
  { value: 'activo', label: 'Activo' },
  { value: 'pausado', label: 'Pausado' },
  { value: 'de_baja', label: 'De baja' },
]

const STATUS_STYLES = {
  activo: { dot: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700', tile: 'Activos' },
  pausado: { dot: 'bg-amber-400', pill: 'bg-amber-50 text-amber-700', tile: 'Pausados' },
  de_baja: { dot: 'bg-slate-400', pill: 'bg-slate-100 text-slate-600', tile: 'De baja' },
}

const statusOf = (c) => c.status || 'activo'

const fmtShort = (d) => d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

// Aviso de las bajas/pausas automáticas (por fecha "Vigente hasta")
function autoNote(c) {
  const status = statusOf(c)
  if (status === 'pausado' && c.pausa_automatica && c.pausado_desde) {
    const baja = new Date(`${String(c.pausado_desde).slice(0, 10)}T12:00:00`)
    baja.setDate(baja.getDate() + 15)
    return { text: `Vencida · baja auto. el ${fmtShort(baja)}`, tone: 'text-amber-700' }
  }
  if (status === 'activo' && c.plan_vigente_hasta) {
    const end = new Date(`${String(c.plan_vigente_hasta).slice(0, 10)}T12:00:00`)
    const days = Math.ceil((end.getTime() - Date.now()) / 86400000)
    if (days < 0) return { text: 'Vencida · se pausa esta noche', tone: 'text-red-600' }
    if (days <= 7) return { text: `Vence en ${days} ${days === 1 ? 'día' : 'días'}`, tone: 'text-amber-700' }
  }
  return null
}

function ClientCard({ c, onStatusChange }) {
  const [updating, setUpdating] = useState(false)
  const status = statusOf(c)
  const style = STATUS_STYLES[status] || STATUS_STYLES.activo

  const handleChange = async (e) => {
    const newStatus = e.target.value
    setUpdating(true)
    await onStatusChange(c.id, newStatus)
    setUpdating(false)
  }

  return (
    <div className="group flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-light hover:shadow-md sm:p-5">
      <Link to={`/admin/clientes/${c.id}`} className="flex min-w-0 flex-1 items-center gap-4">
        <ClientAvatar client={c} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display font-bold text-navy transition-colors group-hover:text-orange">
            {c.full_name || c.email}
          </span>
          <span className="block truncate text-xs text-text-secondary">
            {c.email} {c.objetivo_entrenamiento ? `· ${formatObjetivo(c.objetivo_entrenamiento)}` : ''}
          </span>
          <span className="mt-0.5 block truncate text-[11px] font-semibold text-slate-400">
            Última conexión: {c.ultima_conexion ? timeAgo(c.ultima_conexion).toLowerCase() : 'sin datos todavía'}
          </span>
          {autoNote(c) && (
            <span className={`mt-0.5 block truncate text-[11px] font-bold ${autoNote(c).tone}`}>{autoNote(c).text}</span>
          )}
        </span>
      </Link>

      <div className="relative shrink-0">
        <span className={`pointer-events-none absolute left-3 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full ${style.dot}`} />
        <select
          value={status}
          onChange={handleChange}
          onClick={(e) => e.stopPropagation()}
          disabled={updating}
          aria-label={`Estado de ${c.full_name || c.email}`}
          className={`cursor-pointer appearance-none rounded-full border-0 py-1.5 pl-6 pr-3 text-xs font-bold transition disabled:opacity-50 ${style.pill}`}
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <span
        aria-hidden="true"
        className="hidden text-slate-300 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-orange sm:block"
      >
        →
      </span>
    </div>
  )
}

function ListSkeleton() {
  return (
    <div role="status" className="mt-8 space-y-3">
      <span className="sr-only">Cargando clientes…</span>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5">
          <div className="h-11 w-11 animate-pulse rounded-full bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-1/3 animate-pulse rounded-full bg-slate-200" />
            <div className="h-3 w-1/2 animate-pulse rounded-full bg-slate-100" />
          </div>
          <div className="h-7 w-20 animate-pulse rounded-full bg-slate-100" />
        </div>
      ))}
    </div>
  )
}

function ClientList({ title, clients, onStatusChange, muted = false }) {
  if (clients.length === 0) return null
  return (
    <div className="mt-8">
      <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
        {title} ({clients.length})
      </p>
      <ul className={`mt-3 space-y-3 ${muted ? 'opacity-75' : ''}`}>
        {clients.map((c, i) => (
          <Reveal as="li" key={c.id} delay={Math.min(i, 6) * 50}>
            <ClientCard c={c} onStatusChange={onStatusChange} />
          </Reveal>
        ))}
      </ul>
    </div>
  )
}

export default function AdminClients() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('todos')
  const [toast, showToast] = useToast()

  useEffect(() => {
    listClients().then(({ clients, error }) => {
      setClients(clients)
      setError(error)
      setLoading(false)
    })
  }, [])

  const handleStatusChange = async (clientId, newStatus) => {
    const { error } = await updateClientStatus(clientId, newStatus)
    if (error) {
      showToast('Error al actualizar el estado: ' + error.message, 'error')
      return
    }
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, status: newStatus } : c))
    )
    const label = STATUS_OPTIONS.find((s) => s.value === newStatus)?.label
    showToast(`Estado cambiado a ${label?.toLowerCase()}`)
  }

  const counts = useMemo(() => {
    const result = { activo: 0, pausado: 0, de_baja: 0 }
    clients.forEach((c) => {
      const s = statusOf(c)
      result[s] = (result[s] || 0) + 1
    })
    return result
  }, [clients])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return clients.filter((c) => {
      if (statusFilter !== 'todos' && statusOf(c) !== statusFilter) return false
      if (!q) return true
      return [c.full_name, c.email, c.telefono, formatObjetivo(c.objetivo_entrenamiento)]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    })
  }, [clients, query, statusFilter])

  const activos = filtered.filter((c) => statusOf(c) === 'activo')
  const noActivos = filtered.filter((c) => statusOf(c) !== 'activo')

  const toggleFilter = (value) => setStatusFilter((prev) => (prev === value ? 'todos' : value))

  return (
    // Se añade min-h-screen, bg-slate-50 y pt-32 para librar el Navbar
    <div className="min-h-screen bg-slate-50 px-6 pt-32 pb-20 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-wide text-orange-dark">Admin</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-navy">Tus clientes</h1>
        </Reveal>

        {/* Check-ins por revisar + contador del plan gratis */}
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Reveal delay={60}>
            <PendingCheckins />
          </Reveal>
          <Reveal delay={120}>
            <DownloadsStats />
          </Reveal>
        </div>

        {/* Resumen: cada tarjeta filtra la lista */}
        {!loading && !error && clients.length > 0 && (
          <div className="mt-8 grid grid-cols-3 gap-3">
            {STATUS_OPTIONS.map((s, i) => {
              const style = STATUS_STYLES[s.value]
              const active = statusFilter === s.value
              return (
                <Reveal key={s.value} delay={100 + i * 80}>
                  <button
                    type="button"
                    onClick={() => toggleFilter(s.value)}
                    aria-pressed={active}
                    className={`w-full rounded-2xl p-4 text-left transition-all duration-300 sm:p-5 ${
                      active
                        ? 'bg-navy text-white shadow-lg shadow-navy/20'
                        : 'bg-white text-navy ring-1 ring-slate-100 hover:ring-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide opacity-70">
                      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                      {style.tile}
                    </span>
                    <span className="mt-2 block font-display text-3xl font-extrabold">
                      <CountUp to={counts[s.value] || 0} duration={900} />
                    </span>
                  </button>
                </Reveal>
              )
            })}
          </div>
        )}

        {/* Buscador */}
        {!loading && !error && clients.length > 0 && (
          <Reveal delay={300} className="relative mt-4">
            <svg className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
              <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre, email, teléfono u objetivo"
              aria-label="Buscar clientes"
              className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm font-medium text-navy outline-none transition focus:border-orange focus:ring-4 focus:ring-orange/10"
            />
          </Reveal>
        )}

        {loading && <ListSkeleton />}

        {error && (
          <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            Error al cargar clientes: {error.message}
          </p>
        )}

        {!loading && !error && clients.length === 0 && (
          <p className="mt-6 text-sm text-text-secondary">
            Aún no tienes ningún cliente en la tabla `clients`.
          </p>
        )}

        {!loading && !error && clients.length > 0 && filtered.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center">
            <p className="text-sm text-text-secondary">Ningún cliente coincide con la búsqueda.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setStatusFilter('todos')
              }}
              className="mt-3 text-sm font-bold text-navy hover:text-orange"
            >
              Limpiar filtros
            </button>
          </div>
        )}

        {!loading && (
          <>
            <ClientList title="Activos" clients={activos} onStatusChange={handleStatusChange} />
            <ClientList title="No activos" clients={noActivos} onStatusChange={handleStatusChange} muted />
          </>
        )}
      </div>

      <Toast toast={toast} />
    </div>
  )
}
