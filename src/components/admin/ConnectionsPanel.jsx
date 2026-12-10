import { useEffect, useMemo, useState } from 'react'
import { listClientConnections, timeAgo } from '../../lib/conexiones'

const DAY = 86400000

const fmtDateTime = (iso) =>
  new Date(iso).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

const dayKey = (t) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

/*
  Últimas conexiones del cliente, para su ficha:
  - "Última conexión: hace 3 h · App"
  - Rejilla de los últimos 28 días (como el calendario de GitHub)
  - Lista desplegable con fecha, hora y si fue web o app
*/
export default function ConnectionsPanel({ client }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!client?.id) return
    let cancelled = false
    listClientConnections(client.id).then(({ connections, error: loadError }) => {
      if (cancelled) return
      setRows(connections)
      setError(loadError)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [client?.id])

  const { days, activeDays } = useMemo(() => {
    const set = new Set(rows.map((r) => dayKey(r.created_at)))
    const now = Date.now()
    const list = Array.from({ length: 28 }, (_, i) => {
      const t = now - (27 - i) * DAY
      return { t, on: set.has(dayKey(t)) }
    })
    return { days: list, activeDays: list.filter((d) => d.on).length }
  }, [rows])

  const last = client?.ultima_conexion || rows[0]?.created_at
  const lastPlatform = client?.ultima_plataforma || rows[0]?.plataforma
  const daysSince = last ? Math.floor((Date.now() - new Date(last).getTime()) / DAY) : null
  const tone =
    daysSince === null ? 'bg-slate-300' : daysSince <= 3 ? 'bg-emerald-500' : daysSince <= 10 ? 'bg-amber-400' : 'bg-red-500'

  return (
    <div className="mt-5 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className={`h-2.5 w-2.5 rounded-full ${tone}`} />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Última conexión</p>
            <p className="text-sm font-bold text-navy">
              {loading && !last ? '…' : timeAgo(last)}
              {last && lastPlatform && (
                <span className="ml-1.5 rounded-md bg-white px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-slate-500 ring-1 ring-slate-200">
                  {lastPlatform === 'app' ? 'App' : 'Web'}
                </span>
              )}
            </p>
          </div>
        </div>
        <p className="text-[11px] font-semibold text-slate-500">
          <span className="font-extrabold text-navy">{activeDays}</span> de 28 días con actividad
        </p>
      </div>

      {/* Últimos 28 días */}
      <div className="mt-3 grid grid-cols-[repeat(28,minmax(0,1fr))] gap-1" aria-label="Días con conexión en las últimas 4 semanas">
        {days.map((d, i) => (
          <span
            key={i}
            title={new Date(d.t).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' })}
            className={`aspect-square rounded-[3px] ${d.on ? 'brand-gradient' : 'bg-slate-200/70'}`}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[9px] font-semibold text-slate-400">
        <span>hace 4 semanas</span>
        <span>hoy</span>
      </div>

      {error && (
        <p className="mt-3 text-[11px] font-semibold text-red-600">
          No se pudieron cargar: {error.message}. ¿Has ejecutado el SQL de conexiones?
        </p>
      )}

      {rows.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="mt-3 text-[11px] font-bold text-navy underline-offset-2 hover:underline"
          >
            {open ? 'Ocultar' : 'Ver'} últimas conexiones ({rows.length})
          </button>
          {open && (
            <ul className="mt-2 max-h-56 animate-fade-in divide-y divide-slate-200/70 overflow-y-auto">
              {rows.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-2 text-xs">
                  <span className="font-semibold capitalize text-navy">{fmtDateTime(r.created_at)}</span>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400">
                    {r.plataforma === 'app' ? 'App' : 'Web'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
