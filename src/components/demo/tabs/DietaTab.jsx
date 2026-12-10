import { useEffect, useState } from 'react'
import { MEALS } from '../../../lib/macros'
import { usePrefersReducedMotion } from '../../../hooks/useMotion'
import { demoDietEntries } from '../demoData'

// Solo g y ml van "por 100": en unidades (2 huevos) multiplicar por /100
// daba cifras absurdas. Misma regla que en la app real.
const PER_100_UNITS = ['g', 'ml']
const isPer100 = (it) => PER_100_UNITS.includes(it.unidad || 'g')

const scale = (it, key) =>
  isPer100(it) ? ((Number(it.foods?.[key]) || 0) * (Number(it.cantidad_g) || 0)) / 100 : 0

const MACRO_STYLE = [
  { key: 'proteinas', label: 'Proteína', kcalPerG: 4, color: '#0f172a', bar: 'bg-navy' },
  { key: 'carbos', label: 'Carbohidratos', kcalPerG: 4, color: '#3B82F6', bar: 'bg-[#3B82F6]' },
  { key: 'grasas', label: 'Grasas', kcalPerG: 9, color: '#EA580C', bar: 'bg-orange' },
]

/* Anillo con un segmento por macro, que se dibuja al aparecer */
function MacroRing({ segments, kcal }) {
  const reduced = usePrefersReducedMotion()
  const [drawn, setDrawn] = useState(false)

  useEffect(() => {
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setDrawn(true))
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [])

  const r = 42
  const c = 2 * Math.PI * r
  let start = 0

  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
      <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#f1f5f9" strokeWidth="9" />
        {segments.map((s, i) => {
          const len = Math.max(0, (s.pct / 100) * c - 1.5)
          const offset = -start
          start += (s.pct / 100) * c
          return (
            <circle
              key={s.key}
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="9"
              strokeDasharray={`${drawn ? len : 0} ${c}`}
              strokeDashoffset={offset}
              style={{
                transition: reduced ? 'none' : `stroke-dasharray 900ms cubic-bezier(0.22, 1, 0.36, 1) ${i * 180}ms`,
              }}
            />
          )
        })}
      </svg>
      <div className="flex flex-col items-center text-center">
        <span className="font-display text-xl font-extrabold leading-none tabular-nums text-navy">
          {kcal.toLocaleString('es-ES')}
        </span>
        <span className="mt-1 text-[7px] font-bold uppercase tracking-widest text-slate-400">kcal / día</span>
      </div>
    </div>
  )
}

export default function DietaTab() {
  const [openMeal, setOpenMeal] = useState(() => {
    const first = MEALS.find((m) => demoDietEntries.some((e) => e.momento_dia === m.id))
    return first?.id ?? null
  })

  let totalKcal = 0
  const totals = { proteinas: 0, carbos: 0, grasas: 0 }

  const meals = MEALS.map((meal) => {
    const items = demoDietEntries.filter((e) => e.momento_dia === meal.id)
    // Con opciones (pollo O merluza) se hace la media entre opciones,
    // igual que la app real: sumar las dos inflaba las kcal del día
    const base = items.filter((e) => !e.opcion)
    const optionIds = [...new Set(items.filter((e) => e.opcion).map((e) => Number(e.opcion)))]
    const sumOf = (list, key) => list.reduce((s, it) => s + scale(it, key), 0)
    const avgOptions = (key) =>
      optionIds.length
        ? optionIds.reduce((s, id) => s + sumOf(items.filter((e) => Number(e.opcion) === id), key), 0) / optionIds.length
        : 0
    const kcal = sumOf(base, 'calorias') + avgOptions('calorias')
    totalKcal += kcal
    MACRO_STYLE.forEach(({ key }) => {
      totals[key] += sumOf(base, key) + avgOptions(key)
    })
    return { meal, items, kcal: Math.round(kcal) }
  }).filter((m) => m.items.length > 0)

  totalKcal = Math.round(totalKcal)

  // % por energía (4/4/9 kcal por gramo), no por gramos:
  // 30 g de grasa "pesan" mucho más en kcal que 30 g de carbos
  const macroKcal = MACRO_STYLE.map((m) => totals[m.key] * m.kcalPerG)
  const macroKcalSum = macroKcal.reduce((a, b) => a + b, 0) || 1
  const segments = MACRO_STYLE.map((m, i) => ({
    ...m,
    g: Math.round(totals[m.key]),
    pct: Math.round((macroKcal[i] / macroKcalSum) * 100),
  }))

  const todayName = new Date().toLocaleDateString('es-ES', { weekday: 'long' })

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-orange">Tu plan activo</p>
        <div className="flex items-center justify-between">
          <h2 className="mt-1 font-display text-2xl font-extrabold text-navy">Nutrición</h2>
          <span className="mt-1 rounded-full bg-orange/10 px-2.5 py-1 text-[8px] font-extrabold uppercase tracking-wider text-orange">
            Hoy · {todayName}
          </span>
        </div>
      </div>

      {/* Anillo + macros */}
      <div className="rounded-[1.5rem] bg-white p-4 shadow-sm ring-1 ring-slate-100">
        <div className="flex items-center gap-4">
          <MacroRing segments={segments} kcal={totalKcal} />

          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            {segments.map((m, i) => (
              <div key={m.key}>
                <div className="mb-1 flex justify-between text-[9px] font-bold">
                  <span className="flex items-center gap-1.5 text-navy">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: m.color }} />
                    {m.label}
                  </span>
                  <span className="tabular-nums text-slate-500">
                    {m.g} g <span className="font-medium text-slate-300">· {m.pct}%</span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${m.bar} origin-left animate-[grow-x_900ms_cubic-bezier(0.22,1,0.36,1)_both]`}
                    style={{ width: `${m.pct}%`, animationDelay: `${i * 150}ms` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <style>{`@keyframes grow-x { from { transform: scaleX(0) } to { transform: scaleX(1) } }`}</style>
      </div>

      {/* Comidas: acordeón, una abierta a la vez */}
      <div className="flex flex-col gap-2.5">
        {meals.map(({ meal, items, kcal }) => {
          const isOpen = openMeal === meal.id
          const share = totalKcal ? Math.round((kcal / totalKcal) * 100) : 0
          return (
            <div
              key={meal.id}
              className={`overflow-hidden rounded-[1.25rem] bg-white shadow-sm ring-1 transition-shadow ${
                isOpen ? 'ring-orange/30 shadow-md' : 'ring-slate-100'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenMeal(isOpen ? null : meal.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 p-3.5 text-left transition-colors hover:bg-slate-50"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-base" aria-hidden="true">
                    {meal.icon}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold text-navy">{meal.label}</h3>
                    <p className="mt-0.5 text-[9px] font-semibold text-slate-400">
                      {kcal} kcal · {items.length} {items.length === 1 ? 'alimento' : 'alimentos'}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-md bg-slate-50 px-1.5 py-0.5 text-[9px] font-extrabold tabular-nums text-slate-500">
                    {share}%
                  </span>
                  <svg
                    className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-orange' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                  <ul className="flex flex-col gap-2.5 border-t border-slate-50 px-3.5 pb-3.5 pt-3">
                    {items.map((it) => {
                      const per100 = isPer100(it)
                      return (
                        <li key={it.id} className="flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-bold text-navy">{it.foods?.nombre}</p>
                            <p className="mt-0.5 truncate text-[9px] font-bold text-slate-400">
                              {it.cantidad_g} {it.unidad || 'g'}
                              {it.opcion ? <span className="text-orange"> · Opción {it.opcion}</span> : ' · Todos los días'}
                            </p>
                          </div>
                          <span className="shrink-0 text-[10px] font-extrabold tabular-nums text-navy">
                            {per100 ? `${Math.round(scale(it, 'calorias'))} kcal` : '—'}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
