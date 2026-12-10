import { formatPace, formatSecondsToTime } from '../../lib/running'
import { useInView, usePrefersReducedMotion, EASE_OUT } from '../../hooks/useMotion'

/*
  Resultados de la calculadora de running.
  - Ritmo grande arriba
  - Una tarjeta por distancia con tiempo previsto y ritmo
  - Barras de ritmo: cuanto más larga la prueba, más lento el ritmo
    (Riegel), y se ve de un vistazo cuánto se "pierde" por kilómetro
*/
export default function RunningResults({ pace, predictions, knownLabel, knownKm }) {
  const [ref, inView] = useInView({ threshold: 0.3 })
  const reduced = usePrefersReducedMotion()
  const visible = inView || reduced

  const rows = predictions.map((p) => ({
    ...p,
    pace: p.seconds / p.km,
    isKnown: knownKm != null && Math.abs(p.km - knownKm) < 0.01,
  }))

  // Escala de las barras: del ritmo más rápido al más lento, con margen
  const paces = rows.map((r) => r.pace)
  const fastest = Math.min(...paces, pace)
  const slowest = Math.max(...paces, pace)
  const span = slowest - fastest || 1
  const widthFor = (p) => 55 + ((p - fastest) / span) * 45 // 55 % … 100 %

  // Riegel pierde fiabilidad lejos de la distancia conocida
  const farFromKnown = knownKm != null && (knownKm < 3 || rows.some((r) => r.km / knownKm > 8))

  return (
    <div ref={ref} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      {/* Ritmo principal */}
      <div className="relative bg-navy px-6 py-8 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-orange/25 blur-3xl"
        />
        <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-orange">Tu ritmo medio</p>
        <p className="relative mt-2 font-display text-5xl font-extrabold tabular-nums text-white">
          {formatPace(pace).replace(' /km', '')}
          <span className="ml-1 text-lg font-bold text-slate-400">/km</span>
        </p>
        <p className="relative mt-2 text-xs text-slate-400">Basado en tu marca en {knownLabel}</p>
      </div>

      <div className="p-6">
        {/* Predicciones */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {rows.map((p, i) => (
            <div
              key={p.label}
              className={`relative rounded-xl p-3 text-center transition-all ${
                p.isKnown ? 'bg-orange/10 ring-1 ring-orange/30' : 'bg-surface-soft'
              }`}
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'none' : 'translateY(8px)',
                transition: reduced ? 'none' : `opacity 500ms ease ${i * 90}ms, transform 500ms ${EASE_OUT} ${i * 90}ms`,
              }}
            >
              {p.isKnown && (
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-orange px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white">
                  Tu marca
                </span>
              )}
              <p className="text-[11px] font-semibold text-text-secondary">{p.label}</p>
              <p className="mt-1 font-display text-base font-bold tabular-nums text-navy">
                {formatSecondsToTime(p.seconds)}
              </p>
              <p className="mt-0.5 text-[10px] font-semibold tabular-nums text-slate-400">{formatPace(p.pace)}</p>
            </div>
          ))}
        </div>

        {/* Barras de ritmo */}
        <div className="mt-6">
          <p className="mb-3 text-xs font-semibold text-navy-light">Cómo cambia tu ritmo con la distancia</p>
          <div className="space-y-2">
            {rows.map((p, i) => (
              <div key={p.label} className="grid grid-cols-[88px_1fr] items-center gap-3 sm:grid-cols-[110px_1fr]">
                <span className="truncate text-[11px] font-semibold text-text-secondary">{p.label}</span>
                <div className="h-6 rounded-md bg-surface-soft">
                  <div
                    className={`flex h-full items-center justify-end rounded-md px-2 ${p.isKnown ? 'bg-orange' : 'bg-navy'}`}
                    style={{
                      width: visible ? `${widthFor(p.pace)}%` : '0%',
                      transition: reduced ? 'none' : `width 900ms ${EASE_OUT} ${200 + i * 120}ms`,
                    }}
                  >
                    <span className="whitespace-nowrap text-[10px] font-bold tabular-nums text-white">
                      {formatPace(p.pace).replace(' /km', '')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-5 text-center text-[11px] leading-relaxed text-text-secondary">
          Predicción orientativa (fórmula de Riegel). El resultado real depende de tu entrenamiento
          específico para esa distancia.
          {farFromKnown && ' Cuanto más lejos esté la distancia de tu marca, menos precisa es.'}
        </p>
      </div>
    </div>
  )
}