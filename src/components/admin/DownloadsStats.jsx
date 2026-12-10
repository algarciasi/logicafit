import { useEffect, useMemo, useState } from 'react'
import { listFreePlanDownloads } from '../../lib/freePlanDownloads'
import CountUp from '../ui/CountUp'

const DAY = 86400000
const SEEN_KEY = 'logicafit:descargas-vistas-hasta'
const dayKey = (d) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`
}

/*
  Contador del plan gratuito: total, por plan, últimos 7 días, barras de
  las últimas 2 semanas y los contactos que han dado su email.
*/
export default function DownloadsStats() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showContacts, setShowContacts] = useState(false)
  const [copied, setCopied] = useState(false)
  const [newSinceVisit, setNewSinceVisit] = useState(0)

  useEffect(() => {
    let cancelled = false
    listFreePlanDownloads().then(({ downloads, error: loadError }) => {
      if (cancelled) return
      setRows(downloads)
      setError(loadError)
      setLoading(false)
      if (loadError) return
      // "Nuevas desde tu última visita": se recuerda en este navegador
      try {
        const seen = Number(localStorage.getItem(SEEN_KEY)) || 0
        if (seen > 0) {
          setNewSinceVisit(downloads.filter((d) => new Date(d.created_at).getTime() > seen).length)
        }
        localStorage.setItem(SEEN_KEY, String(Date.now()))
      } catch {
        // sin almacenamiento: no se muestra el aviso
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  const stats = useMemo(() => {
    const now = Date.now()
    const byPlan = { volumen: 0, definicion: 0 }
    const sources = {}
    let week = 0
    const perDay = new Map()
    rows.forEach((r) => {
      byPlan[r.plan] = (byPlan[r.plan] || 0) + 1
      const t = new Date(r.created_at).getTime()
      if (now - t < 7 * DAY) week += 1
      if (now - t < 14 * DAY) perDay.set(dayKey(t), (perDay.get(dayKey(t)) || 0) + 1)
      const src = r.origen || 'directo'
      sources[src] = (sources[src] || 0) + 1
    })
    const days = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(now - (13 - i) * DAY)
      return { label: d.toLocaleDateString('es-ES', { day: 'numeric' }), value: perDay.get(dayKey(d)) || 0 }
    })
    const contacts = rows.filter((r) => r.email && r.acepta_contacto)
    const topSources = Object.entries(sources).sort((a, b) => b[1] - a[1]).slice(0, 4)
    return { byPlan, week, days, contacts, topSources }
  }, [rows])

  const copyEmails = async () => {
    const list = [...new Set(stats.contacts.map((c) => c.email))].join(', ')
    try {
      await navigator.clipboard.writeText(list)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copia los emails:', list)
    }
  }

  if (loading) return <div className="h-28 animate-pulse rounded-3xl bg-slate-100" aria-hidden="true" />

  if (error) {
    return (
      <div className="rounded-3xl bg-white p-5 ring-1 ring-slate-100">
        <h2 className="font-display text-lg font-extrabold text-navy">Descargas del plan gratis</h2>
        <p className="mt-2 text-xs font-semibold text-red-600">
          No se pudieron cargar: {error.message}. ¿Has ejecutado el SQL de descargas?
        </p>
      </div>
    )
  }

  const max = Math.max(1, ...stats.days.map((d) => d.value))

  return (
    <div className="rounded-3xl bg-white p-5 ring-1 ring-slate-100 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-extrabold text-navy">Descargas del plan gratis</h2>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">logicafit.com/plan-gratis</p>
        </div>
        <div className="text-right">
          <p className="font-display text-3xl font-extrabold tabular-nums text-navy">
            <CountUp to={rows.length} />
          </p>
          {newSinceVisit > 0 && (
            <span className="brand-gradient mt-1 inline-block animate-fade-in rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-navy">
              +{newSinceVisit} desde tu última visita
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          ['Volumen', stats.byPlan.volumen],
          ['Definición', stats.byPlan.definicion],
          ['Últimos 7 días', stats.week],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-slate-50 px-3 py-2.5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
            <p className="mt-0.5 font-display text-lg font-extrabold tabular-nums text-navy">{value}</p>
          </div>
        ))}
      </div>

      {/* Últimas 2 semanas */}
      <div className="mt-4 flex h-16 items-end gap-1" aria-label="Descargas de los últimos 14 días">
        {stats.days.map((d, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1" title={`${d.value} descargas`}>
            <div
              className={`w-full rounded-t ${d.value > 0 ? 'brand-gradient' : 'bg-slate-100'}`}
              style={{ height: `${Math.max(6, (d.value / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[9px] font-semibold text-slate-400">
        <span>hace 2 semanas</span>
        <span>hoy</span>
      </div>

      {stats.topSources.length > 0 && rows.length > 0 && (
        <p className="mt-3 text-[11px] text-slate-500">
          <span className="font-bold text-navy">Origen: </span>
          {stats.topSources.map(([src, n]) => `${src} (${n})`).join(' · ')}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => setShowContacts((v) => !v)}
          className="rounded-full bg-slate-100 px-4 py-2 text-xs font-bold text-navy transition hover:bg-slate-200"
        >
          {showContacts ? 'Ocultar' : 'Ver'} contactos ({stats.contacts.length})
        </button>
        {stats.contacts.length > 0 && (
          <button
            type="button"
            onClick={copyEmails}
            className="rounded-full px-4 py-2 text-xs font-bold text-navy ring-1 ring-slate-200 transition hover:ring-navy"
          >
            {copied ? 'Copiados' : 'Copiar emails'}
          </button>
        )}
      </div>

      {showContacts && (
        <ul className="mt-3 max-h-72 divide-y divide-slate-100 overflow-y-auto">
          {stats.contacts.length === 0 && (
            <li className="py-3 text-xs text-slate-400">Nadie ha dejado su email todavía.</li>
          )}
          {stats.contacts.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-navy">{c.nombre || 'Sin nombre'}</p>
                <a href={`mailto:${c.email}`} className="truncate text-xs text-slate-500 hover:text-orange">
                  {c.email}
                </a>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[10px] font-extrabold uppercase text-orange-dark">
                  {c.plan === 'definicion' ? 'Definición' : 'Volumen'}
                </p>
                <p className="text-[10px] text-slate-400">{new Date(c.created_at).toLocaleDateString('es-ES')}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
