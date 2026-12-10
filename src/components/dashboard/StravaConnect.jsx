import { useEffect, useRef, useState } from 'react'
import { getStravaAuthorizeUrl, syncStravaActivities, disconnectStrava } from '../../lib/strava'
import { listStravaActivities } from '../../lib/stravaActivities'
import { notify } from '../ui/Toast'

// Redondeamos los minutos totales primero: antes 3599 s salía "0h 60min"
function formatDuration(seconds) {
  const totalMin = Math.round((Number(seconds) || 0) / 60)
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  return h > 0 ? `${h}h ${String(m).padStart(2, '0')}min` : `${m} min`
}

function formatDistance(meters) {
  return `${(meters / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} km`
}

const shortDate = (iso) =>
  new Date(iso).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })

const errorText = (error, data) => error?.message || data?.error?.message || data?.error || 'Error desconocido'

function StravaLogo({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
    </svg>
  )
}

export default function StravaConnect({ client }) {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [disconnecting, setDisconnecting] = useState(false)
  const [confirmDisconnect, setConfirmDisconnect] = useState(false)
  const [error, setError] = useState(null)
  const confirmTimer = useRef(null)

  const load = async () => {
    setLoading(true)
    const { activities, error } = await listStravaActivities(client.id)
    setActivities(activities)
    setError(error)
    setLoading(false)
  }

  useEffect(() => {
    if (client?.strava_connected) {
      load()
    } else {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client?.id, client?.strava_connected])

  useEffect(() => () => clearTimeout(confirmTimer.current), [])

  const handleSync = async () => {
    setSyncing(true)
    const { data, error } = await syncStravaActivities(client.id)
    setSyncing(false)
    if (error || data?.error) {
      notify('Error al sincronizar: ' + errorText(error, data), 'error')
      return
    }
    notify('Strava sincronizado')
    load()
  }

  // Doble toque en vez de window.confirm (que en la app Android queda feo)
  const handleDisconnect = async () => {
    if (!confirmDisconnect) {
      setConfirmDisconnect(true)
      clearTimeout(confirmTimer.current)
      confirmTimer.current = setTimeout(() => setConfirmDisconnect(false), 4000)
      return
    }
    clearTimeout(confirmTimer.current)
    setConfirmDisconnect(false)
    setDisconnecting(true)
    const { data, error } = await disconnectStrava(client.id)
    setDisconnecting(false)
    if (error || data?.error) {
      notify('Error al desconectar: ' + errorText(error, data), 'error')
      return
    }
    // Recargamos para que el panel refleje el nuevo estado (ya no conectado)
    window.location.reload()
  }

  if (!client?.strava_connected) {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#FC4C02] to-[#e03d00] p-5 text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -right-6 -top-6 text-white/10">
          <StravaLogo className="h-36 w-36" />
        </div>
        <p className="relative font-display text-lg font-extrabold">Conecta tu Strava</p>
        <p className="relative mt-1 max-w-xs text-xs font-medium leading-relaxed text-white/85">
          Tus carreras y salidas aparecerán aquí solas, y yo las veré para ajustar tu plan.
        </p>
        <a
          href={getStravaAuthorizeUrl()}
          className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-extrabold text-[#FC4C02] shadow-md transition hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
        >
          <StravaLogo />
          Conectar con Strava
        </a>
      </div>
    )
  }

  const totalKm = activities.reduce((sum, a) => sum + (Number(a.distancia_m) || 0), 0) / 1000
  const totalSec = activities.reduce((sum, a) => sum + (Number(a.duracion_s) || 0), 0)

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Conectado
        </p>
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FC4C02] px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:brightness-95 disabled:opacity-60"
          >
            <svg
              className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {syncing ? 'Sincronizando…' : 'Sincronizar'}
          </button>
          <button
            type="button"
            onClick={handleDisconnect}
            disabled={disconnecting}
            className={`text-[11px] font-bold transition disabled:opacity-60 ${
              confirmDisconnect ? 'text-red-600' : 'text-slate-400 hover:text-red-500'
            }`}
          >
            {disconnecting ? 'Desconectando…' : confirmDisconnect ? '¿Seguro? Toca otra vez' : 'Desconectar'}
          </button>
        </div>
      </div>

      {loading && (
        <div className="mt-4 space-y-2" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      )}

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">{error.message}</p>
      )}

      {!loading && activities.length === 0 && !error && (
        <p className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-xs font-medium text-slate-400">
          Aún no hay actividades sincronizadas. Pulsa «Sincronizar».
        </p>
      )}

      {!loading && activities.length > 0 && (
        <>
          {/* Resumen de lo sincronizado */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              ['Actividades', activities.length],
              ['Distancia', `${totalKm.toLocaleString('es-ES', { maximumFractionDigits: 0 })} km`],
              ['Tiempo', formatDuration(totalSec)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-slate-50 px-3 py-2.5 text-center ring-1 ring-slate-100">
                <p className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">{label}</p>
                <p className="mt-0.5 font-display text-sm font-extrabold tabular-nums text-navy">{value}</p>
              </div>
            ))}
          </div>

          <ul className="mt-3 space-y-2">
            {activities.map((a, i) => {
              const parts = [a.tipo]
              if (Number(a.distancia_m) > 0) parts.push(formatDistance(a.distancia_m))
              if (Number(a.duracion_s) > 0) parts.push(formatDuration(a.duracion_s))
              if (Number(a.desnivel_m) > 0) parts.push(`+${Math.round(a.desnivel_m)} m`)
              return (
                <li
                  key={a.id}
                  className="animate-fade-in-up"
                  style={{ animationDelay: `${Math.min(i, 8) * 50}ms`, animationFillMode: 'both' }}
                >
                  <a
                    href={`https://www.strava.com/activities/${a.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-xl bg-slate-50 p-3 transition hover:bg-slate-100"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FC4C02]/10 text-[#FC4C02]">
                      <StravaLogo />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-sm font-bold text-navy">{a.nombre}</p>
                        <span className="shrink-0 text-[10px] font-semibold capitalize text-slate-400">
                          {shortDate(a.fecha)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500">{parts.filter(Boolean).join(' · ')}</p>
                    </div>
                    <svg className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#FC4C02]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                    </svg>
                  </a>
                </li>
              )
            })}
          </ul>
        </>
      )}

      <p className="mt-4 text-right text-[10px] font-bold uppercase tracking-wider text-slate-400">
        Powered by <span className="text-[#FC4C02]">Strava</span>
      </p>
    </div>
  )
}
