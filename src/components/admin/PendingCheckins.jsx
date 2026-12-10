import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { checkinScore, listPendingCheckins } from '../../lib/checkins'
import { levelStyle } from './CheckinReviewPanel'

const ago = (iso) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
  if (days <= 0) return 'hoy'
  if (days === 1) return 'ayer'
  return `hace ${days} días`
}

/*
  Bandeja de check-ins sin revisar (arriba de la lista de clientes).
  Los "en riesgo" salen primero.
*/
export default function PendingCheckins() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    listPendingCheckins().then(({ checkins, error: loadError }) => {
      if (cancelled) return
      const order = { risk: 0, warn: 1, unknown: 2, good: 3 }
      setItems(
        checkins
          .map((c) => ({ ...c, score: checkinScore(c) }))
          .sort((a, b) => order[a.score.level] - order[b.score.level])
      )
      setError(loadError)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <div className="h-28 animate-pulse rounded-3xl bg-slate-100" aria-hidden="true" />

  return (
    <div className="rounded-3xl bg-white p-5 ring-1 ring-slate-100 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-extrabold text-navy">Check-ins por revisar</h2>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Respuestas semanales de tus clientes
          </p>
        </div>
        <span
          className={`flex h-9 min-w-9 items-center justify-center rounded-full px-2.5 font-display text-base font-extrabold ${
            items.length > 0 ? 'brand-gradient text-navy' : 'bg-slate-100 text-slate-400'
          }`}
        >
          {items.length}
        </span>
      </div>

      {error && (
        <p className="mt-3 text-xs font-semibold text-red-600">
          No se pudieron cargar: {error.message}. ¿Has ejecutado el SQL de check-ins?
        </p>
      )}

      {!error && items.length === 0 && (
        <p className="mt-3 text-sm text-slate-400">Todo al día. No tienes check-ins pendientes.</p>
      )}

      {items.length > 0 && (
        <ul className="mt-4 divide-y divide-slate-100">
          {items.slice(0, 8).map((c) => {
            const style = levelStyle(c.score.level)
            return (
              <li key={c.id}>
                <Link
                  to={`/admin/clientes/${c.client_id}#checkins`}
                  className="group flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-navy group-hover:text-orange">{c.client_name}</p>
                      <p className="text-[11px] font-semibold text-slate-400">Enviado {ago(c.created_at)}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${style.chip}`}>
                    {style.label}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
      {items.length > 8 && (
        <p className="mt-2 text-center text-[11px] font-semibold text-slate-400">y {items.length - 8} más</p>
      )}
    </div>
  )
}
