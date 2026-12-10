import { useEffect, useState } from 'react'
import { CHECKIN_SCALES, checkinScore, listClientCheckins, reviewCheckin } from '../../lib/checkins'

const LEVEL = {
  good: { label: 'Bien', dot: 'bg-emerald-500', chip: 'bg-emerald-50 text-emerald-700' },
  warn: { label: 'Ojo', dot: 'bg-amber-500', chip: 'bg-amber-50 text-amber-700' },
  risk: { label: 'En riesgo', dot: 'bg-red-500', chip: 'bg-red-50 text-red-700' },
  unknown: { label: '—', dot: 'bg-slate-300', chip: 'bg-slate-100 text-slate-500' },
}

export const levelStyle = (level) => LEVEL[level] || LEVEL.unknown

const fmtWeek = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })

/* Barra de 1 a 5. En las escalas invertidas (estrés, hambre) un 5 es malo */
function ScaleBar({ scale, value }) {
  const v = Number(value)
  const good = scale.invert ? 6 - v : v
  const color = good >= 4 ? 'bg-emerald-500' : good >= 3 ? 'bg-amber-400' : 'bg-red-500'
  return (
    <div className="grid grid-cols-[92px_1fr_18px] items-center gap-2">
      <span className="truncate text-[11px] font-semibold text-slate-500">{scale.label}</span>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        {v > 0 && <div className={`h-full rounded-full ${color}`} style={{ width: `${(v / 5) * 100}%` }} />}
      </div>
      <span className="text-right text-[11px] font-extrabold tabular-nums text-navy">{v || '–'}</span>
    </div>
  )
}

function CheckinItem({ checkin, onReviewed }) {
  const [reply, setReply] = useState(checkin.respuesta || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [open, setOpen] = useState(!checkin.revisado_at)
  const { avg, level } = checkinScore(checkin)
  const style = levelStyle(level)

  const save = async () => {
    setSaving(true)
    setError(null)
    const { checkin: updated, error: saveError } = await reviewCheckin(checkin.id, reply)
    setSaving(false)
    if (saveError) {
      setError(saveError.message)
      return
    }
    onReviewed(updated)
    setOpen(false)
  }

  return (
    <li className={`rounded-2xl bg-white ring-1 ${checkin.revisado_at ? 'ring-slate-100' : 'ring-orange/40 shadow-sm'}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 p-4 text-left"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`} />
          <div className="min-w-0">
            <p className="text-sm font-bold text-navy">Semana del {fmtWeek(checkin.semana)}</p>
            <p className="text-[11px] font-semibold text-slate-400">
              {checkin.revisado_at ? 'Revisado' : 'Sin revisar'}
              {checkin.peso ? ` · ${String(checkin.peso).replace('.', ',')} kg` : ''}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${style.chip}`}>
            {style.label}
            {avg !== null && ` · ${avg.toLocaleString('es-ES', { maximumFractionDigits: 1 })}`}
          </span>
          <svg
            className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {open && (
        <div className="animate-fade-in border-t border-slate-100 p-4">
          <div className="space-y-2">
            {CHECKIN_SCALES.map((s) => (
              <ScaleBar key={s.key} scale={s} value={checkin[s.key]} />
            ))}
          </div>

          {[
            ['Lo mejor', checkin.logro],
            ['Lo que más le ha costado', checkin.dificultad],
            ['Comentario', checkin.comentario],
          ]
            .filter(([, text]) => text)
            .map(([label, text]) => (
              <div key={label} className="mt-3 rounded-xl bg-slate-50 px-3 py-2.5">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">{label}</p>
                <p className="mt-1 whitespace-pre-line text-sm text-navy">{text}</p>
              </div>
            ))}

          <label className="mt-4 block">
            <span className="text-xs font-bold text-navy">Tu respuesta (la verá en su app)</span>
            <textarea
              rows={3}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Ej. Buena semana. La que viene subimos 2,5 kg en sentadilla y mantenemos calorías."
              className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-navy outline-none placeholder:text-slate-300 focus:border-orange focus:ring-1 focus:ring-orange"
            />
          </label>
          {error && <p className="mt-2 text-xs font-semibold text-red-600">{error}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="brand-button rounded-full px-5 py-2.5 text-xs font-extrabold disabled:opacity-60"
            >
              {saving ? 'Guardando…' : reply.trim() ? 'Responder y marcar revisado' : 'Marcar como revisado'}
            </button>
            {checkin.revisado_at && (
              <span className="text-[11px] font-semibold text-slate-400">
                Revisado el {new Date(checkin.revisado_at).toLocaleDateString('es-ES')}
              </span>
            )}
          </div>
        </div>
      )}
    </li>
  )
}

/* Check-ins de un cliente, para su ficha en el admin */
export default function CheckinReviewPanel({ clientId, onChange }) {
  const [checkins, setCheckins] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!clientId) return
    let cancelled = false
    listClientCheckins(clientId).then(({ checkins: list, error: loadError }) => {
      if (cancelled) return
      setCheckins(list)
      setError(loadError)
      setLoading(false)
      // Viniendo de "Check-ins por revisar" (enlace con #checkins), baja hasta aquí
      if (window.location.hash === '#checkins') {
        setTimeout(() => {
          document.getElementById('checkins')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 150)
      }
    })
    return () => {
      cancelled = true
    }
  }, [clientId])

  if (loading) return <div className="h-24 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />

  if (error) {
    return (
      <p className="rounded-2xl border border-red-100 bg-red-50 p-4 text-xs font-semibold text-red-600">
        No se pudieron cargar los check-ins: {error.message}
      </p>
    )
  }

  if (checkins.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-8 text-center text-xs font-medium text-slate-400">
        Todavía no ha enviado ningún check-in. Le aparece solo en su pantalla de Inicio cada semana.
      </p>
    )
  }

  return (
    <ol className="space-y-3">
      {checkins.map((c) => (
        <CheckinItem
          key={c.id}
          checkin={c}
          onReviewed={(updated) => {
            setCheckins((list) => list.map((x) => (x.id === updated.id ? updated : x)))
            onChange?.()
          }}
        />
      ))}
    </ol>
  )
}
