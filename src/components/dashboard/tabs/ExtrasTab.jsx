import { useEffect, useMemo, useState } from 'react'
import { listClientDiet } from '../../../lib/diets'
import EmptyState from '../EmptyState'

// Logos en PNG dentro de public/brand/
const SUPERMARKET_STYLES = {
  'Mercadona': { bg: 'bg-[#00824B]', text: 'text-[#00824B]', badge: 'bg-[#00824B]/5', logo: '/brand/mercadona.png' },
  'Lidl': { bg: 'bg-[#0050AA]', text: 'text-[#0050AA]', badge: 'bg-[#0050AA]/5', logo: '/brand/lidl.png' },
  'Dia': { bg: 'bg-[#aa0000]', text: 'text-[#aa0000]', badge: 'bg-[#aa0000]/5', logo: '/brand/dia.png' },
  'Consum': { bg: 'bg-[#EA7A28]', text: 'text-[#EA7A28]', badge: 'bg-[#EA7A28]/5', logo: '/brand/consum.png' },
  'Carrefour': { bg: 'bg-[#00387B]', text: 'text-[#00387B]', badge: 'bg-[#00387B]/5', logo: '/brand/carrefour.png' },
  'Suplementación': { bg: 'bg-navy', text: 'text-navy', badge: 'bg-slate-50', logo: '/brand/prozis.png' },
  'General': { bg: 'bg-slate-500', text: 'text-slate-500', badge: 'bg-slate-50', icon: '📝' },
}

/* Cantidad legible: 1250 g → "1,25 kg"; las unidades se muestran tal cual */
function formatAmount(amount, unit) {
  const rounded = Math.round(amount)
  if (unit === 'g' && rounded >= 1000) {
    return `${(amount / 1000).toLocaleString('es-ES', { maximumFractionDigits: 2 })} kg`
  }
  if (unit === 'ml' && rounded >= 1000) {
    return `${(amount / 1000).toLocaleString('es-ES', { maximumFractionDigits: 2 })} l`
  }
  return `${rounded.toLocaleString('es-ES')} ${unit}`
}

// Las marcas de la lista se guardan en este móvil/navegador:
// si cierras la app en mitad de la compra, siguen ahí
const storageKey = (clientId) => `logicafit:compra:${clientId}`

function loadChecked(clientId) {
  try {
    return JSON.parse(localStorage.getItem(storageKey(clientId)) || '{}')
  } catch {
    return {}
  }
}

function saveChecked(clientId, value) {
  try {
    localStorage.setItem(storageKey(clientId), JSON.stringify(value))
  } catch {
    // modo privado o sin espacio: la lista funciona igual, solo no se recuerda
  }
}

export default function ExtrasTab({ client }) {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [checkedItems, setCheckedItems] = useState({})

  useEffect(() => {
    if (!client?.id) {
      setLoading(false)
      return
    }
    setCheckedItems(loadChecked(client.id))
    listClientDiet(client.id).then(({ entries }) => {
      setEntries(entries || [])
      setLoading(false)
    })
  }, [client?.id])

  const toggleCheck = (key) => {
    setCheckedItems((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      if (client?.id) saveChecked(client.id, next)
      return next
    })
  }

  const clearChecks = () => {
    setCheckedItems({})
    if (client?.id) saveChecked(client.id, {})
  }

  const groupedBySupermarket = useMemo(() => {
    const shoppingMap = {}
    const mealGroups = {}

    entries.forEach((e) => {
      if (!mealGroups[e.momento_dia]) mealGroups[e.momento_dia] = []
      mealGroups[e.momento_dia].push(e)
    })

    Object.values(mealGroups).forEach((items) => {
      const specificItems = items.filter((e) => e.opcion || e.dia_semana)
      const optionsCount = new Set(specificItems.map((e) => Number(e.opcion || 1))).size || 1

      items.forEach((e) => {
        if (!e.foods) return

        const isBase = !e.opcion && !e.dia_semana
        const divisor = isBase ? 1 : optionsCount
        const days = e.dia_semana ? 1 : 7
        const unit = e.unidad || 'g'

        const amountPerWeek = (Number(e.cantidad_g || 0) * days) / divisor

        const superM = e.foods.supermercado || 'General'
        // La unidad forma parte de la clave: no se suman gramos con unidades
        const key = `${superM}-${e.foods.nombre}-${unit}`

        if (!shoppingMap[key]) {
          shoppingMap[key] = {
            key,
            name: e.foods.nombre,
            super: superM,
            amount: 0,
            unit,
            url: e.foods.url_compra,
          }
        }
        shoppingMap[key].amount += amountPerWeek
      })
    })

    const grouped = Object.values(shoppingMap).reduce((acc, item) => {
      if (!acc[item.super]) acc[item.super] = []
      acc[item.super].push(item)
      return acc
    }, {})

    Object.keys(grouped).forEach((key) => {
      grouped[key].sort((a, b) => a.name.localeCompare(b.name, 'es'))
    })

    return grouped
  }, [entries])

  if (!client) {
    return (
      <EmptyState
        icon="🔍"
        title="Ficha no encontrada"
        body="Tu cuenta existe pero no está vinculada a ningún cliente todavía. Escríbeme y lo reviso."
      />
    )
  }

  if (loading) {
    return (
      <div className="flex animate-pulse flex-col gap-6 p-2" role="status">
        <span className="sr-only">Cargando tu lista de la compra…</span>
        <div className="h-20 w-full rounded-[2rem] border border-slate-100 bg-white shadow-sm"></div>
        <div className="h-64 w-full rounded-[2rem] border border-slate-100 bg-white shadow-sm"></div>
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="pb-24">
        <EmptyState
          icon="🛒"
          title="Sin lista de la compra"
          body="No hay ninguna dieta asignada todavía. En cuanto tenga tu plan, tu lista aparecerá aquí."
        />
      </div>
    )
  }

  const allItems = Object.values(groupedBySupermarket).flat()
  const checkedCount = allItems.filter((item) => checkedItems[item.key]).length
  const progress = allItems.length > 0 ? (checkedCount / allItems.length) * 100 : 0

  return (
    <div className="flex flex-col gap-6 pb-24 animate-fade-in">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-orange">Material adicional</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-navy">Lista de la compra</h2>
        <p className="mt-2 text-sm font-medium leading-relaxed text-slate-500">
          Resumen semanal calculado automáticamente en base a tu dieta asignada.
        </p>
      </div>

      {/* Progreso de la compra */}
      <div className="sticky top-20 z-20 rounded-2xl bg-navy p-4 shadow-lg shadow-navy/20">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-bold text-white">
            <span className="font-display text-lg font-extrabold text-orange">{checkedCount}</span>
            <span className="text-slate-400"> / {allItems.length}</span> en el carro
          </p>
          {checkedCount > 0 && (
            <button
              type="button"
              onClick={clearChecks}
              className="text-[11px] font-bold uppercase tracking-wider text-slate-400 transition hover:text-white"
            >
              Empezar de nuevo
            </button>
          )}
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${
              progress === 100 ? 'bg-emerald-400' : 'bg-orange'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
        {progress === 100 && (
          <p className="mt-2 text-xs font-bold text-emerald-300">¡Compra completa!</p>
        )}
      </div>

      <div className="flex flex-col gap-6">
        {Object.entries(groupedBySupermarket).map(([superName, items]) => {
          const style = SUPERMARKET_STYLES[superName] || SUPERMARKET_STYLES['General']
          const doneHere = items.filter((item) => checkedItems[item.key]).length

          return (
            <div key={superName} className="overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-slate-100 transition-all hover:shadow-md">
              <div className="flex items-center justify-between border-b border-slate-50 p-6">
                <div className="flex items-center gap-3.5">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl p-2.5 ${style.badge}`}>
                    {style.logo ? (
                      <img src={style.logo} alt={`Logo ${superName}`} className="h-full w-full object-contain" />
                    ) : (
                      <span className="text-2xl" aria-hidden="true">{style.icon}</span>
                    )}
                  </div>
                  <div>
                    <h3 className={`font-display text-xl font-extrabold ${style.text}`}>{superName}</h3>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                      {doneHere}/{items.length} {items.length === 1 ? 'producto' : 'productos'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-6">
                <ul className="flex flex-col gap-2">
                  {items.map((item) => {
                    const isChecked = Boolean(checkedItems[item.key])

                    return (
                      <li
                        key={item.key}
                        className={`group relative flex items-center justify-between rounded-2xl p-3 transition-colors ${
                          isChecked ? 'bg-slate-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isChecked}
                          className="flex flex-1 items-center gap-4 text-left"
                          onClick={() => toggleCheck(item.key)}
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                              isChecked ? `${style.bg} scale-110 border-transparent` : 'border-slate-300 bg-transparent'
                            }`}
                          >
                            {isChecked && (
                              <svg className="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </span>

                          <span>
                            <span className={`block text-sm font-bold transition-all ${isChecked ? 'text-slate-400 line-through' : 'text-navy'}`}>
                              {item.name}
                            </span>
                            <span className="mt-0.5 block text-[11px] font-bold text-slate-400">
                              {formatAmount(item.amount, item.unit)} a la semana
                            </span>
                          </span>
                        </button>

                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`ml-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                              isChecked ? 'bg-slate-100 text-slate-300' : `${style.badge} ${style.text} hover:opacity-80`
                            }`}
                            title={`Comprar en ${superName}`}
                            aria-label={`Comprar ${item.name} en ${superName}`}
                          >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                          </a>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
