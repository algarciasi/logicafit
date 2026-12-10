import { useMemo, useState } from 'react'
import BeforeAfter from '../../ui/BeforeAfter'
import { usePrefersReducedMotion } from '../../../hooks/useMotion'

const IconWeight = <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" /></svg>
const IconTape = <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" /></svg>
const IconDumbbell = <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" /></svg>

const WEEK = 7 * 24 * 60 * 60 * 1000
const WEEKS = 10

/*
  Datos de ejemplo generados hacia atrás desde hoy (semanales), con algo
  de ruido estable para que parezcan reales y la demo no "caduque".
*/
function series(from, to, wobble = 0.3, step = 0.1) {
  const now = Date.now()
  return Array.from({ length: WEEKS }, (_, i) => {
    const t = i / (WEEKS - 1)
    const noise = Math.sin(i * 2.3 + from) * wobble * (i === 0 || i === WEEKS - 1 ? 0 : 1)
    const raw = from + (to - from) * t + noise
    return { date: now - (WEEKS - 1 - i) * WEEK, value: Math.round(raw / step) * step }
  })
}

const INITIAL = {
  peso: series(82.0, 78.4, 0.35),
  cintura: series(87, 82.5, 0.4, 0.5),
  cadera: series(101, 98, 0.4, 0.5),
  pecho: series(103, 102, 0.4, 0.5),
  press: series(65, 82.5, 1.2, 2.5),
  sentadilla: series(80, 105, 1.5, 2.5),
  muerto: series(100, 130, 2, 2.5),
}

const fmt = (n) => Number(n).toLocaleString('es-ES', { maximumFractionDigits: 1 })
const shortDate = (ms) => new Date(ms).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

const W = 260
const H = 110
const PAD = 10

/* Gráfica de línea: se dibuja al cambiar de métrica y se puede tocar */
function LineChart({ points, color, onHover, hover }) {
  const reduced = usePrefersReducedMotion()
  const values = points.map((p) => p.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  const coords = points.map((p, i) => ({
    x: PAD + (i / Math.max(1, points.length - 1)) * (W - PAD * 2),
    y: 12 + (1 - (p.value - min) / range) * (H - 34),
  }))
  const line = coords.map((c, i) => `${i ? 'L' : 'M'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')
  const area = `${line} L${coords[coords.length - 1].x},${H - 8} L${coords[0].x},${H - 8} Z`
  const gid = `demo-g-${color.replace('#', '')}`

  const pick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * W
    let best = 0
    coords.forEach((c, i) => {
      if (Math.abs(c.x - x) < Math.abs(coords[best].x - x)) best = i
    })
    onHover(best)
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-28 w-full touch-pan-y overflow-visible"
      onPointerMove={pick}
      onPointerDown={pick}
      onPointerLeave={() => onHover(null)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[30, 55, 80].map((y) => (
        <line key={y} x1={PAD} y1={y} x2={W - PAD} y2={y} stroke="#f1f5f9" strokeDasharray="3 3" />
      ))}
      <path d={area} fill={`url(#${gid})`} className={reduced ? '' : 'animate-fade-in'} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="1"
        strokeDasharray="1"
        className={reduced ? '' : 'animate-[demo-draw_1100ms_cubic-bezier(0.22,1,0.36,1)_both]'}
      />
      {hover != null && (
        <line x1={coords[hover].x} x2={coords[hover].x} y1="4" y2={H - 8} stroke="#cbd5e1" strokeDasharray="3 3" />
      )}
      {coords.map((c, i) => (
        <circle
          key={i}
          cx={c.x}
          cy={c.y}
          r={hover === i ? 5 : i === coords.length - 1 && hover == null ? 4.5 : 2.5}
          fill={hover === i ? '#0f172a' : '#fff'}
          stroke={hover === i ? '#fff' : color}
          strokeWidth="2"
        />
      ))}
      <style>{`@keyframes demo-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }`}</style>
    </svg>
  )
}

function ChartCard({ title, subtitle, icon, color, unit, metrics, data, better }) {
  const [metric, setMetric] = useState(metrics[0].id)
  const [hover, setHover] = useState(null)
  const points = data[metric]
  const first = points[0].value
  const last = points[points.length - 1].value
  const shown = hover != null ? points[hover] : points[points.length - 1]
  const diff = last - first
  const good = better === 'up' ? diff > 0 : diff < 0

  return (
    <div className="rounded-[1.5rem] bg-white p-4 shadow-sm ring-1 ring-slate-100">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-base font-extrabold text-navy">{title}</h3>
          <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-widest text-slate-400">{subtitle}</p>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${color}18`, color }}>
          {icon}
        </div>
      </div>

      {metrics.length > 1 && (
        <div className="mb-3 flex gap-1 rounded-full bg-slate-100 p-1">
          {metrics.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMetric(m.id)
                setHover(null)
              }}
              className={`flex-1 truncate rounded-full px-2 py-1 text-[9px] font-extrabold transition-all ${
                metric === m.id ? 'bg-white text-navy shadow-sm' : 'text-slate-500 hover:text-navy'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-end justify-between">
        <div>
          <p className="text-[8px] font-extrabold uppercase tracking-widest text-slate-400">
            {hover != null ? shortDate(shown.date) : 'Valor actual'}
          </p>
          <p className="flex items-baseline gap-1">
            <span className="font-display text-2xl font-extrabold tabular-nums tracking-tight text-navy">{fmt(shown.value)}</span>
            <span className="text-sm font-bold" style={{ color }}>{unit}</span>
          </p>
        </div>
        <span
          className={`mb-1 rounded-full border px-2 py-0.5 text-[9px] font-extrabold tabular-nums ${
            diff === 0 ? 'border-slate-200 bg-slate-50 text-slate-500' : good ? 'border-green-100 bg-green-50 text-green-600' : 'border-red-100 bg-red-50 text-red-600'
          }`}
        >
          {diff > 0 ? '+' : diff < 0 ? '−' : ''}
          {fmt(Math.abs(diff))} {unit} · {WEEKS} sem
        </span>
      </div>

      <div key={metric + points.length} className="mt-2">
        <LineChart points={points} color={color} hover={hover} onHover={setHover} />
      </div>
      <div className="flex justify-between px-1 text-[8px] font-bold text-slate-400">
        <span>{shortDate(points[0].date)}</span>
        <span>{shortDate(points[points.length - 1].date)}</span>
      </div>
    </div>
  )
}

/* Siluetas de ejemplo para el antes/después (SVG en línea, sin fotos reales) */
function silhouette(shoulders, waist, bg, fg) {
  const L = 100 - shoulders
  const R = 100 + shoulders
  const w = waist
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250"><rect width="200" height="250" fill="${bg}"/><circle cx="100" cy="46" r="19" fill="${fg}"/><path d="M${L} 84 Q100 72 ${R} 84 Q${R + 2} 110 ${100 + w} 150 L${100 + w - 1} 196 L${100 - w + 1} 196 L${100 - w} 150 Q${L - 2} 110 ${L} 84 Z" fill="${fg}"/><path d="M${L} 84 L${L - 14} 150 L${L - 5} 153 L${L + 8} 104 Z M${R} 84 L${R + 14} 150 L${R + 5} 153 L${R - 8} 104 Z" fill="${fg}"/><rect x="${100 - w + 2}" y="194" width="${w - 4}" height="56" rx="3" fill="${fg}"/><rect x="102" y="194" width="${w - 4}" height="56" rx="3" fill="${fg}"/></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

// Antes: silueta recta. Después: hombros más anchos y cintura más estrecha
const BEFORE_IMG = silhouette(34, 34, '#e2e8f0', '#94a3b8')
const AFTER_IMG = silhouette(41, 26, '#fff7ed', '#f97316')

const DEMO_ACTIVITIES = [
  { id: 1, nombre: 'Rodaje suave', tipo: 'Run', km: 8.2, min: 44, desnivel: 35, daysAgo: 1 },
  { id: 2, nombre: 'Fuerza · Torso', tipo: 'WeightTraining', km: 0, min: 52, desnivel: 0, daysAgo: 2 },
  { id: 3, nombre: 'Series 6×800', tipo: 'Run', km: 9.6, min: 51, desnivel: 20, daysAgo: 4 },
]

function StravaDemo() {
  const [syncing, setSyncing] = useState(false)
  const [synced, setSynced] = useState(false)

  const sync = () => {
    setSyncing(true)
    setTimeout(() => {
      setSyncing(false)
      setSynced(true)
    }, 1200)
  }

  const totalKm = DEMO_ACTIVITIES.reduce((s, a) => s + a.km, 0)
  const totalMin = DEMO_ACTIVITIES.reduce((s, a) => s + a.min, 0)

  return (
    <div className="rounded-[1.5rem] bg-white p-4 shadow-sm ring-1 ring-slate-100">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FC4C02]/10 text-[#FC4C02]">
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
            </svg>
          </div>
          <div>
            <h3 className="font-display text-base font-extrabold text-navy">Strava</h3>
            <p className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-widest text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {synced ? 'Al día' : 'Conectado'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={sync}
          disabled={syncing}
          className="inline-flex items-center gap-1 rounded-full bg-[#FC4C02] px-2.5 py-1 text-[9px] font-bold text-white transition hover:brightness-95 disabled:opacity-70"
        >
          <svg className={`h-3 w-3 ${syncing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {syncing ? 'Sincronizando' : 'Sincronizar'}
        </button>
      </div>

      <div className="mb-2 grid grid-cols-3 gap-1.5">
        {[
          ['Actividades', DEMO_ACTIVITIES.length],
          ['Distancia', `${fmt(totalKm)} km`],
          ['Tiempo', `${Math.floor(totalMin / 60)}h ${String(totalMin % 60).padStart(2, '0')}`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg bg-slate-50 px-2 py-1.5 text-center">
            <p className="text-[7px] font-extrabold uppercase tracking-wider text-slate-400">{label}</p>
            <p className="font-display text-[11px] font-extrabold tabular-nums text-navy">{value}</p>
          </div>
        ))}
      </div>

      <ul className="flex flex-col gap-1.5">
        {DEMO_ACTIVITIES.map((a) => {
          const parts = [a.tipo]
          if (a.km > 0) parts.push(`${fmt(a.km)} km`)
          parts.push(`${a.min} min`)
          if (a.desnivel > 0) parts.push(`+${a.desnivel} m`)
          const date = new Date(Date.now() - a.daysAgo * 864e5).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })
          return (
            <li key={a.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 p-2.5">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-bold text-navy">{a.nombre}</p>
                <p className="mt-0.5 truncate text-[9px] font-medium text-slate-500">{parts.join(' · ')}</p>
              </div>
              <span className="shrink-0 text-[8px] font-bold capitalize text-slate-400">{date}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* Registro rápido: lo que apuntes aparece al momento en las gráficas */
function QuickLog({ onSave }) {
  const [open, setOpen] = useState(false)
  const [peso, setPeso] = useState('')
  const [cintura, setCintura] = useState('')
  const valid = (v) => /^\d{0,3}([.,]\d{0,1})?$/.test(v)

  const save = (e) => {
    e.preventDefault()
    const p = Number(peso.replace(',', '.'))
    const c = Number(cintura.replace(',', '.'))
    if (!(p > 30 && p < 250) && !(c > 40 && c < 200)) return
    onSave({ peso: p > 30 && p < 250 ? p : null, cintura: c > 40 && c < 200 ? c : null })
    setPeso('')
    setCintura('')
    setOpen(false)
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-orange/30 py-3 text-[11px] font-bold text-orange transition hover:border-orange hover:bg-orange/5"
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange/10 transition-transform duration-300 group-hover:rotate-90">
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 5v14M5 12h14" />
          </svg>
        </span>
        Registrar medidas de esta semana
      </button>
    )
  }

  return (
    <form onSubmit={save} className="animate-fade-in rounded-[1.25rem] bg-white p-4 shadow-sm ring-1 ring-orange/20">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-display text-sm font-extrabold text-navy">Registro de hoy</p>
        <button type="button" onClick={() => setOpen(false)} className="text-[10px] font-bold text-slate-400 hover:text-navy">
          Cancelar
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {[
          ['Peso (kg)', peso, setPeso, '78,0'],
          ['Cintura (cm)', cintura, setCintura, '82'],
        ].map(([label, value, set, ph]) => (
          <label key={label} className="block">
            <span className="mb-1 block text-[9px] font-extrabold text-navy">{label}</span>
            <input
              type="text"
              inputMode="decimal"
              value={value}
              placeholder={ph}
              onChange={(e) => valid(e.target.value) && set(e.target.value)}
              className="h-9 w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-[12px] font-bold text-navy outline-none placeholder:font-medium placeholder:text-slate-300 focus:border-orange focus:bg-white focus:ring-1 focus:ring-orange"
            />
          </label>
        ))}
      </div>
      <button type="submit" className="brand-button mt-3 w-full rounded-lg py-2 text-[11px] font-extrabold">
        Guardar y ver en la gráfica
      </button>
    </form>
  )
}

export default function ProgresoTab() {
  const [data, setData] = useState(INITIAL)

  const addEntry = ({ peso, cintura }) => {
    const now = Date.now()
    setData((d) => ({
      ...d,
      ...(peso ? { peso: [...d.peso, { date: now, value: peso }] } : {}),
      ...(cintura ? { cintura: [...d.cintura, { date: now, value: cintura }] } : {}),
    }))
  }

  const perf = useMemo(
    () => [
      { id: 'press', label: 'Press banca' },
      { id: 'sentadilla', label: 'Sentadilla' },
      { id: 'muerto', label: 'P. muerto' },
    ],
    []
  )

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-orange">Tu evolución</p>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-navy">Progreso</h2>
        <p className="mt-2 text-[11px] font-medium leading-relaxed text-slate-500">
          Toca las gráficas para ver cada semana. Prueba a registrar un peso: aparece al momento.
        </p>
      </div>

      <QuickLog onSave={addEntry} />

      <ChartCard
        title="Peso corporal"
        subtitle="Tendencia semanal"
        icon={IconWeight}
        color="#EA580C"
        unit="kg"
        metrics={[{ id: 'peso', label: 'Peso' }]}
        data={data}
        better="down"
      />

      <ChartCard
        title="Medidas"
        subtitle="Evolución de contornos"
        icon={IconTape}
        color="#3B82F6"
        unit="cm"
        metrics={[
          { id: 'cintura', label: 'Cintura' },
          { id: 'cadera', label: 'Cadera' },
          { id: 'pecho', label: 'Pecho' },
        ]}
        data={data}
        better="down"
      />

      <ChartCard
        title="Rendimiento"
        subtitle="Peso máximo por ejercicio"
        icon={IconDumbbell}
        color="#10B981"
        unit="kg"
        metrics={perf}
        data={data}
        better="up"
      />

      {/* Cambio físico con el comparador real */}
      <div className="rounded-[1.5rem] bg-white p-4 shadow-sm ring-1 ring-slate-100">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-extrabold text-navy">Cambio físico</h3>
            <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-widest text-slate-400">Arrastra la línea</p>
          </div>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-slate-500">
            Ilustración
          </span>
        </div>
        <BeforeAfter before={BEFORE_IMG} after={AFTER_IMG} alt="silueta de ejemplo" />
        <p className="mt-2 text-center text-[9px] font-medium text-slate-400">
          En tu cuenta se comparan tu primera foto y la más reciente de cada ángulo.
        </p>
      </div>

      <StravaDemo />
    </div>
  )
}
