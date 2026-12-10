import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { CHECKIN_SCALES, addCheckin, checkinWeek, isCheckinOpen, listMyCheckins, nextCheckinDate } from '../../lib/checkins'
import { addProgressEntry } from '../../lib/notes'
import { notify } from '../ui/Toast'

const fmtWeek = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })

/* Fila de 1 a 5 en botones */
function Scale({ scale, value, onChange }) {
  return (
    <fieldset>
      <legend className="text-sm font-bold text-navy">{scale.question}</legend>
      <div className="mt-2 grid grid-cols-5 gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => {
          const active = Number(value) === n
          return (
            <button
              key={n}
              type="button"
              onClick={() => onChange(n)}
              aria-pressed={active}
              aria-label={`${scale.label}: ${n} de 5`}
              className={`h-11 rounded-xl text-sm font-extrabold transition-all active:scale-95 ${
                active
                  ? 'brand-gradient text-navy shadow-md ring-1 ring-orange/40'
                  : 'bg-slate-50 text-slate-500 ring-1 ring-slate-200 hover:ring-orange/40'
              }`}
            >
              {n}
            </button>
          )
        })}
      </div>
      <div className="mt-1 flex justify-between text-[10px] font-semibold text-slate-400">
        <span>{scale.low}</span>
        <span>{scale.high}</span>
      </div>
    </fieldset>
  )
}

function CheckinForm({ clientId, onClose, onSaved }) {
  const [answers, setAnswers] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const set = (key, value) => setAnswers((a) => ({ ...a, [key]: value }))
  const answered = CHECKIN_SCALES.filter((s) => answers[s.key]).length
  const complete = answered === CHECKIN_SCALES.length

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && !saving && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose, saving])

  const setPeso = (e) => {
    const v = e.target.value
    if (v === '' || /^\d{0,3}([.,]\d{0,2})?$/.test(v)) set('peso', v)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!complete) {
      setError('Responde las 6 preguntas de arriba (los textos son opcionales).')
      return
    }
    setSaving(true)
    setError(null)
    const { checkin, error: saveError } = await addCheckin(clientId, answers)
    if (saveError) {
      setSaving(false)
      setError(saveError.message)
      return
    }
    // El peso también va a tu gráfica de progreso (no hace falta apuntarlo dos veces)
    const peso = Number(String(answers.peso || '').replace(',', '.'))
    if (peso > 30 && peso < 300) {
      const { error: pesoError } = await addProgressEntry(clientId, { peso })
      if (pesoError) console.error('Check-in guardado, pero el peso no pasó a Progreso:', pesoError)
    }
    setSaving(false)
    notify('Check-in enviado. Lo reviso y te respondo por aquí.')
    onSaved(checkin)
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[160] flex items-end justify-center bg-navy/70 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label="Check-in semanal"
        className="flex max-h-[94vh] w-full max-w-lg animate-fade-in-up flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]"
      >
        <div className="shrink-0 border-b border-slate-100 px-6 pb-4 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-orange">
                Semana del {fmtWeek(checkinWeek())}
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-navy">Check-in semanal</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              aria-label="Cerrar"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-navy"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          {/* Progreso del formulario */}
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="brand-gradient h-full rounded-full transition-[width] duration-500 ease-out"
              style={{ width: `${(answered / CHECKIN_SCALES.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="space-y-6 overflow-y-auto px-6 py-6">
          {CHECKIN_SCALES.map((scale) => (
            <Scale key={scale.key} scale={scale} value={answers[scale.key]} onChange={(v) => set(scale.key, v)} />
          ))}

          <label className="block">
            <span className="text-sm font-bold text-navy">Peso de esta semana (opcional)</span>
            <div className="mt-2 flex items-center gap-2">
              <input
                type="text"
                inputMode="decimal"
                value={answers.peso || ''}
                onChange={setPeso}
                placeholder="Ej. 74,5"
                className="h-11 w-32 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-navy outline-none focus:border-orange focus:bg-white focus:ring-1 focus:ring-orange"
              />
              <span className="text-sm font-semibold text-slate-400">kg · en ayunas, mejor</span>
            </div>
          </label>

          {[
            ['logro', '¿Qué ha ido mejor esta semana?', 'Ej. He cumplido los 4 entrenos'],
            ['dificultad', '¿Qué te ha costado más?', 'Ej. Las cenas fuera de casa'],
            ['comentario', '¿Algo más que deba saber?', 'Molestias, cambios de horario, dudas…'],
          ].map(([key, label, ph]) => (
            <label key={key} className="block">
              <span className="text-sm font-bold text-navy">
                {label} <span className="font-medium text-slate-400">(opcional)</span>
              </span>
              <textarea
                rows={2}
                maxLength={1000}
                value={answers[key] || ''}
                onChange={(e) => set(key, e.target.value)}
                placeholder={ph}
                className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-navy outline-none placeholder:text-slate-300 focus:border-orange focus:bg-white focus:ring-1 focus:ring-orange"
              />
            </label>
          ))}

          {error && (
            <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-bold text-red-600">{error}</p>
          )}
        </div>

        <div className="shrink-0 border-t border-slate-100 px-6 py-4">
          <button
            type="submit"
            disabled={saving}
            className="brand-button flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-extrabold disabled:opacity-60"
          >
            {saving ? 'Enviando…' : complete ? 'Enviar check-in' : `Responde ${CHECKIN_SCALES.length - answered} más`}
          </button>
        </div>
      </form>
    </div>,
    document.body
  )
}

/*
  Tarjeta del check-in en Inicio:
  - Domingo (y lunes de margen): si falta el de la semana, aparece la
    tarjeta para rellenarlo. El lunes se marca como "último día".
  - Resto de días: solo un recordatorio pequeño con la fecha del próximo.
  - Si ya lo envió: confirmación y, cuando respondas, tu mensaje.
*/
export default function CheckinCard({ client, onSaved }) {
  const [checkins, setCheckins] = useState([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!client?.id) return
    let cancelled = false
    listMyCheckins(client.id).then(({ checkins: list, error }) => {
      if (cancelled) return
      if (error) console.error('Error cargando check-ins:', error)
      setCheckins(list)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [client?.id])

  if (!client?.id || loading) return null

  const checkinOpen = isCheckinOpen()
  const thisWeek = checkins.find((c) => c.semana === checkinWeek())
  const lastReply = checkins.find((c) => c.respuesta)
  const lastDay = checkinOpen && new Date().getDay() !== 0 // lunes de margen
  const urgent = checkinOpen // domingo y lunes: tarjeta destacada
  const next = nextCheckinDate()
  const nextLabel = next.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })

  const handleSaved = (checkin) => {
    setOpen(false)
    if (checkin) setCheckins((list) => [checkin, ...list])
    onSaved?.()
  }

  return (
    <>
      {!checkinOpen && !thisWeek ? (
        <div className="flex items-center gap-3 rounded-[1.75rem] bg-white px-5 py-4 shadow-sm ring-1 ring-slate-100">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange/10 text-orange">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 3v3m8-3v3M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z" />
            </svg>
          </span>
          <div>
            <p className="text-sm font-bold text-navy">Próximo check-in: {nextLabel}</p>
            <p className="text-xs font-medium text-slate-400">El domingo valoras la semana completa en 1 minuto.</p>
          </div>
        </div>
      ) : !thisWeek ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`group relative overflow-hidden rounded-[1.75rem] p-5 text-left transition hover:-translate-y-0.5 ${
            urgent ? 'bg-navy text-white shadow-xl shadow-navy/20' : 'bg-white text-navy shadow-sm ring-1 ring-slate-100'
          }`}
        >
          {urgent && (
            <span className="absolute right-5 top-5 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-orange opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-orange" />
            </span>
          )}
          <p className={`text-[10px] font-extrabold uppercase tracking-[0.15em] ${urgent ? 'text-orange' : 'text-slate-400'}`}>
            {lastDay ? 'Último día · check-in de la semana pasada' : 'Check-in semanal · 1 minuto'}
          </p>
          <p className="mt-1 font-display text-xl font-extrabold">¿Qué tal ha ido la semana?</p>
          <p className={`mt-1 text-xs font-semibold ${urgent ? 'text-white/70' : 'text-slate-500'}`}>
            6 preguntas rápidas para que ajuste tu plan.
          </p>
          <span
            className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition group-hover:gap-2.5 ${
              urgent ? 'brand-gradient text-navy' : 'bg-navy text-white'
            }`}
          >
            Hacer check-in <span aria-hidden="true">→</span>
          </span>
        </button>
      ) : (
        <div className="rounded-[1.75rem] bg-white p-5 shadow-sm ring-1 ring-slate-100">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            </span>
            <div>
              <p className="font-display text-base font-extrabold text-navy">Check-in de esta semana enviado</p>
              <p className="text-xs font-semibold text-slate-400">
                {thisWeek.revisado_at ? 'Revisado' : 'Pendiente de revisar'}
              </p>
            </div>
          </div>
        </div>
      )}

      {lastReply && (
        <div className="relative rounded-[1.75rem] bg-white p-5 shadow-sm ring-1 ring-slate-100">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-orange">
            Mensaje de Alberto · semana del {fmtWeek(lastReply.semana)}
          </p>
          <p className="mt-2 whitespace-pre-line text-sm font-medium leading-relaxed text-slate-600">
            {lastReply.respuesta}
          </p>
        </div>
      )}

      {open && <CheckinForm clientId={client.id} onClose={() => setOpen(false)} onSaved={handleSaved} />}
    </>
  )
}
