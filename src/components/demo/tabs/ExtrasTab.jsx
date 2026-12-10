import { useMemo, useState } from 'react'
import { demoDietEntries } from '../demoData'

/*
  Demo de la lista de la compra: la misma lógica que la pestaña real
  (cantidades semanales a partir de la dieta, agrupadas por súper), pero
  las marcas solo viven en memoria: al salir de la demo se borran.
*/
const SUPER_STYLES = {
  Mercadona: { color: '#00824B', logo: '/brand/mercadona.png' },
  Lidl: { color: '#0050AA', logo: '/brand/lidl.png' },
  Dia: { color: '#aa0000', logo: '/brand/dia.png' },
  Consum: { color: '#EA7A28', logo: '/brand/consum.png' },
  Carrefour: { color: '#00387B', logo: '/brand/carrefour.png' },
  'Suplementación': { color: '#0f172a', logo: '/brand/prozis.png' },
  General: { color: '#64748b' },
}

function formatAmount(amount, unit) {
  const rounded = Math.round(amount)
  if ((unit === 'g' || unit === 'ml') && rounded >= 1000) {
    return `${(amount / 1000).toLocaleString('es-ES', { maximumFractionDigits: 2 })} ${unit === 'g' ? 'kg' : 'l'}`
  }
  return `${rounded.toLocaleString('es-ES')} ${unit}`
}

function buildList(entries) {
  const map = {}
  const byMeal = {}
  entries.forEach((e) => {
    ;(byMeal[e.momento_dia] ||= []).push(e)
  })

  Object.values(byMeal).forEach((items) => {
    const specific = items.filter((e) => e.opcion || e.dia_semana)
    const optionsCount = new Set(specific.map((e) => Number(e.opcion || 1))).size || 1

    items.forEach((e) => {
      if (!e.foods) return
      const isBase = !e.opcion && !e.dia_semana
      const divisor = isBase ? 1 : optionsCount
      const days = e.dia_semana ? 1 : 7
      const unit = e.unidad || 'g'
      const superM = e.foods.supermercado || 'General'
      const key = `${superM}-${e.foods.nombre}-${unit}`
      map[key] ||= { key, name: e.foods.nombre, super: superM, unit, amount: 0 }
      map[key].amount += ((Number(e.cantidad_g) || 0) * days) / divisor
    })
  })

  const grouped = {}
  Object.values(map).forEach((item) => {
    ;(grouped[item.super] ||= []).push(item)
  })
  Object.values(grouped).forEach((list) => list.sort((a, b) => a.name.localeCompare(b.name, 'es')))
  return grouped
}

function SuperBadge({ name }) {
  const style = SUPER_STYLES[name] || SUPER_STYLES.General
  const [logoFailed, setLogoFailed] = useState(false)
  return (
    <span
      className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-slate-200"
      style={{ color: style.color }}
    >
      {style.logo && !logoFailed ? (
        <img src={style.logo} alt="" className="h-5 w-5 object-contain" onError={() => setLogoFailed(true)} />
      ) : (
        <span className="text-[10px] font-extrabold">{name.charAt(0)}</span>
      )}
    </span>
  )
}

export default function ExtrasTab() {
  const grouped = useMemo(() => buildList(demoDietEntries), [])
  const allKeys = Object.values(grouped).flat().map((i) => i.key)
  const [checked, setChecked] = useState({})

  const doneCount = allKeys.filter((k) => checked[k]).length
  const progress = allKeys.length ? doneCount / allKeys.length : 0

  const toggle = (key) => setChecked((p) => ({ ...p, [key]: !p[key] }))

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-orange">Material adicional</p>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-navy">Lista de la compra</h2>
        <p className="mt-2 text-[11px] font-medium leading-relaxed text-slate-500">
          Sale sola de tu dieta, con las cantidades de toda la semana. Ve tachando mientras compras.
        </p>
      </div>

      {allKeys.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center text-[11px] font-medium text-slate-400">
          La lista aparece cuando hay una dieta cargada.
        </p>
      ) : (
        <>
          {/* Progreso */}
          <div className="rounded-[1.25rem] bg-navy p-4 text-white shadow-lg shadow-navy/20">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">En el carro</p>
                <p className="mt-0.5 font-display text-xl font-extrabold tabular-nums">
                  {doneCount}
                  <span className="text-sm text-slate-400"> / {allKeys.length}</span>
                </p>
              </div>
              {doneCount > 0 && (
                <button
                  type="button"
                  onClick={() => setChecked({})}
                  className="text-[10px] font-bold text-slate-400 transition hover:text-white"
                >
                  Empezar de nuevo
                </button>
              )}
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="brand-gradient h-full rounded-full transition-[width] duration-500 ease-out"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            {progress === 1 && (
              <p className="mt-2 animate-fade-in text-[10px] font-bold text-emerald-300">Compra hecha para toda la semana.</p>
            )}
          </div>

          {Object.entries(grouped).map(([superName, items]) => {
            const left = items.filter((i) => !checked[i.key]).length
            return (
              <section key={superName} className="rounded-[1.25rem] bg-white p-3.5 shadow-sm ring-1 ring-slate-100">
                <div className="mb-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <SuperBadge name={superName} />
                    <h3 className="font-display text-sm font-extrabold text-navy">{superName}</h3>
                  </div>
                  <span className="text-[9px] font-extrabold text-slate-400">
                    {left === 0 ? 'Listo' : `${left} ${left === 1 ? 'pendiente' : 'pendientes'}`}
                  </span>
                </div>

                <ul className="flex flex-col">
                  {items.map((item) => {
                    const on = !!checked[item.key]
                    return (
                      <li key={item.key}>
                        <button
                          type="button"
                          onClick={() => toggle(item.key)}
                          aria-pressed={on}
                          className="flex w-full items-center gap-2.5 rounded-lg px-1 py-2 text-left transition hover:bg-slate-50"
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all duration-200 ${
                              on ? 'scale-100 border-orange bg-orange text-white' : 'border-slate-300 bg-white text-transparent'
                            }`}
                          >
                            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M5 13l4 4L19 7" />
                            </svg>
                          </span>
                          <span
                            className={`min-w-0 flex-1 truncate text-[11px] font-bold transition-colors ${
                              on ? 'text-slate-300 line-through' : 'text-navy'
                            }`}
                          >
                            {item.name}
                          </span>
                          <span
                            className={`shrink-0 text-[10px] font-extrabold tabular-nums ${on ? 'text-slate-300' : 'text-slate-500'}`}
                          >
                            {formatAmount(item.amount, item.unit)}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </>
      )}
    </div>
  )
}
