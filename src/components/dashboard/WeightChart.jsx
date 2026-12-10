import { useId, useState } from 'react'
import { useInView, usePrefersReducedMotion } from '../../hooks/useMotion'

const W = 280
const H = 90
const PAD_X = 6
const TOP = 10
const BOTTOM = 80

const shortDate = (iso) =>
  new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

const fmtKg = (n) => Number(n).toLocaleString('es-ES', { maximumFractionDigits: 1 })

/*
  Badge neutro: subir o bajar de peso no es "bueno" o "malo" por sí solo
  (depende del objetivo del cliente), así que solo indica la dirección.
*/
function DiffBadge({ label, diff }) {
  const n = Number(diff)
  const arrow = n > 0 ? '↑' : n < 0 ? '↓' : '='
  return (
    <div className="flex flex-col items-end">
      <span className="mb-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">{label}</span>
      <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-bold tabular-nums text-navy">
        {arrow} {n > 0 ? '+' : ''}
        {fmtKg(n)} kg
      </span>
    </div>
  )
}

export default function WeightChart({ points }) {
  const gradientId = useId().replace(/:/g, '')
  const [ref, inView] = useInView({ threshold: 0.3 })
  const reduced = usePrefersReducedMotion()
  const [hover, setHover] = useState(null)

  const clean = (points || []).filter((p) => Number.isFinite(Number(p.peso)) && Number(p.peso) > 0)

  if (clean.length < 2) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-200 px-5 py-8 text-center text-sm text-text-secondary">
        Necesitas al menos 2 registros de peso para ver la gráfica.
      </p>
    )
  }

  const values = clean.map((p) => Number(p.peso))
  const max = Math.max(...values)
  const min = Math.min(...values)
  const range = max - min || 1

  const coords = clean.map((p, i) => ({
    x: (i / (clean.length - 1)) * (W - PAD_X * 2) + PAD_X,
    y: BOTTOM - ((Number(p.peso) - min) / range) * (BOTTOM - TOP),
  }))

  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')
  const area = `${line} L${coords[coords.length - 1].x.toFixed(1)},${H} L${coords[0].x.toFixed(1)},${H} Z`

  const first = clean[0]
  const last = clean[clean.length - 1]
  const prev = clean[clean.length - 2]

  const diffTotal = (Number(last.peso) - Number(first.peso)).toFixed(1)
  const diffLast = (Number(last.peso) - Number(prev.peso)).toFixed(1)

  const shown = inView || reduced
  const focus = hover != null ? clean[hover] : last

  // Punto más cercano al dedo / ratón
  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * W
    let best = 0
    coords.forEach((c, i) => {
      if (Math.abs(c.x - x) < Math.abs(coords[best].x - x)) best = i
    })
    setHover(best)
  }

  return (
    <div ref={ref} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
            {hover != null ? shortDate(focus.created_at) : 'Evolución de peso'}
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-navy">
            {fmtKg(focus.peso)} <span className="text-base text-slate-400">kg</span>
          </p>
        </div>

        <div className="flex gap-2">
          <DiffBadge label="Último" diff={diffLast} />
          <DiffBadge label="Total" diff={diffTotal} />
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-4 h-24 w-full touch-pan-y overflow-visible"
        onPointerMove={handleMove}
        onPointerDown={handleMove}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label={`Peso de ${fmtKg(first.peso)} a ${fmtKg(last.peso)} kg en ${clean.length} registros`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d={area}
          fill={`url(#${gradientId})`}
          style={{ opacity: shown ? 1 : 0, transition: reduced ? 'none' : 'opacity 900ms ease 500ms' }}
        />

        <path
          d={line}
          fill="none"
          stroke="#f97316"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
          strokeDasharray="1"
          style={{
            strokeDashoffset: shown ? 0 : 1,
            transition: reduced ? 'none' : 'stroke-dashoffset 1200ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />

        {hover != null && (
          <line
            x1={coords[hover].x}
            x2={coords[hover].x}
            y1={0}
            y2={H}
            stroke="#cbd5e1"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        )}

        {coords.map((c, i) => (
          <circle
            key={i}
            cx={c.x}
            cy={c.y}
            r={hover === i || (hover == null && i === coords.length - 1) ? 4.5 : 2.5}
            fill={hover === i ? '#0f172a' : '#f97316'}
            stroke="#fff"
            strokeWidth="1.5"
            style={{
              opacity: shown ? 1 : 0,
              transition: reduced ? 'none' : `opacity 300ms ease ${300 + (i / coords.length) * 900}ms, r 150ms ease`,
            }}
          />
        ))}
      </svg>

      <div className="mt-2 flex justify-between text-[10px] font-semibold text-slate-400">
        <span>{shortDate(first.created_at)}</span>
        <span>{shortDate(last.created_at)}</span>
      </div>
    </div>
  )
}
