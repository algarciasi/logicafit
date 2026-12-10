import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { addRest, getRestState, playRestDone, stopRest, subscribeRest } from '../../lib/restTimer'

const fmt = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/*
  Píldora flotante del descanso, encima de la barra de pestañas.
  Anillo que se vacía, +15 / −15 s y saltar. Al terminar vibra, pita y
  se queda un momento en verde con "¡A por la siguiente!".
*/
export default function RestTimerDock({ offsetClass = 'bottom-28' }) {
  const rest = useSyncExternalStore(subscribeRest, getRestState, getRestState)
  const [now, setNow] = useState(() => Date.now())
  const [finished, setFinished] = useState(false)
  const firedFor = useRef(null)
  const finishTimer = useRef(null)

  useEffect(() => {
    if (!rest) return undefined
    // Descanso nuevo (o +15 s): cancela el cierre del anterior
    clearTimeout(finishTimer.current)
    setFinished(false)
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [rest])

  useEffect(() => () => clearTimeout(finishTimer.current), [])

  const remaining = rest ? rest.endsAt - now : 0

  useEffect(() => {
    if (!rest || remaining > 0) return undefined
    if (firedFor.current === rest.endsAt) return undefined
    firedFor.current = rest.endsAt
    playRestDone()
    setFinished(true)
    finishTimer.current = setTimeout(() => {
      stopRest()
      setFinished(false)
    }, 2500)
    return undefined
  }, [rest, remaining])

  if (!rest) return null

  const progress = rest.total > 0 ? Math.min(1, Math.max(0, remaining / (rest.total * 1000))) : 0
  const r = 18
  const c = 2 * Math.PI * r

  return (
    <div
      role="timer"
      aria-live="polite"
      className={`fixed inset-x-0 ${offsetClass} z-[140] flex justify-center px-4 pointer-events-none`}
    >
      <div
        className={`pointer-events-auto flex animate-fade-in-up items-center gap-3 rounded-full py-2 pl-2 pr-3 shadow-2xl ring-1 transition-colors duration-300 ${
          finished ? 'bg-emerald-600 ring-emerald-400/50' : 'bg-navy ring-white/10'
        }`}
      >
        <div className="relative flex h-11 w-11 items-center justify-center">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
            <circle cx="22" cy="22" r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />
            <circle
              cx="22"
              cy="22"
              r={r}
              fill="none"
              stroke={finished ? '#fff' : '#DBAA1E'}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - progress)}
              style={{ transition: 'stroke-dashoffset 250ms linear' }}
            />
          </svg>
          {finished ? (
            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="h-4 w-4 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>

        <div className="min-w-[4.5rem]">
          <p className="font-display text-xl font-extrabold leading-none tabular-nums text-white">
            {finished ? '¡Vamos!' : fmt(remaining)}
          </p>
          <p className="mt-0.5 max-w-[9rem] truncate text-[10px] font-semibold text-white/60">
            {finished ? 'A por la siguiente serie' : rest.label ? `Descanso · ${rest.label}` : 'Descanso'}
          </p>
        </div>

        {!finished && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => addRest(-15)}
              aria-label="Quitar 15 segundos"
              className="h-8 rounded-full bg-white/10 px-2.5 text-[11px] font-bold text-white transition hover:bg-white/20"
            >
              −15
            </button>
            <button
              type="button"
              onClick={() => addRest(15)}
              aria-label="Añadir 15 segundos"
              className="h-8 rounded-full bg-white/10 px-2.5 text-[11px] font-bold text-white transition hover:bg-white/20"
            >
              +15
            </button>
            <button
              type="button"
              onClick={stopRest}
              aria-label="Saltar descanso"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
