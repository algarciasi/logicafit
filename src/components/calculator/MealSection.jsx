import FoodSearch from './FoodSearch'
import { scaleFood } from '../../lib/generatePdf'

const STEP = 10 // gramos por toque en − / +

export default function MealSection({ meal, target, items, onAdd, onUpdateGrams, onRemove }) {
  const totals = items.reduce(
    (acc, it) => {
      const s = scaleFood(it, it.grams)
      acc.kcal += s.kcal
      acc.protein += s.protein
      acc.carbs += s.carbs
      acc.fat += s.fat
      return acc
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  )

  // Porcentaje real (puede pasar de 100). Antes se limitaba a 100 antes de
  // comprobarlo y la barra nunca se ponía roja al pasarse.
  const pct = target.calories > 0 ? Math.round((totals.kcal / target.calories) * 100) : 0
  const over = pct > 110
  const onTarget = pct >= 90 && pct <= 110

  const barColor = over ? 'bg-red-400' : onTarget ? 'bg-emerald-500' : 'bg-orange'
  const pctColor = over ? 'text-red-500' : onTarget ? 'text-emerald-600' : 'text-orange-dark'

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-display text-lg font-bold text-navy">
          <span className="text-lg" aria-hidden="true">{meal.icon}</span> {meal.label}
        </p>
        <span className="text-[11px] font-semibold text-text-secondary">
          <span className={`font-bold tabular-nums ${items.length ? pctColor : ''}`}>
            {Math.round(totals.kcal)}
          </span>{' '}
          / ~{target.calories} kcal
        </span>
      </div>

      <div
        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-soft"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${meal.label}: ${pct}% del objetivo`}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${barColor}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
      {items.length > 0 && (
        <p className={`mt-1.5 text-right text-[10px] font-bold ${pctColor}`}>
          {pct}% del objetivo{over ? ' · te has pasado' : onTarget ? ' · en objetivo' : ''}
        </p>
      )}

      <div className="mt-4">
        <FoodSearch onAdd={(food) => onAdd(meal.id, food)} />
      </div>

      {items.length > 0 && (
        <ul className="mt-3 space-y-2">
          {items.map((it) => {
            const grams = Number(it.grams) || 0
            return (
              <li
                key={it.key}
                className="flex animate-fade-in-up items-center gap-2 rounded-xl bg-surface-soft px-3 py-2 text-sm"
              >
                <span className="min-w-0 flex-1 truncate text-navy-light">{it.nombre}</span>

                {/* Cantidad con − / + */}
                <div className="flex items-center rounded-lg bg-white ring-1 ring-slate-200">
                  <button
                    type="button"
                    onClick={() => onUpdateGrams(meal.id, it.key, Math.max(0, grams - STEP))}
                    aria-label={`Quitar ${STEP} g de ${it.nombre}`}
                    className="flex h-7 w-7 items-center justify-center text-slate-400 transition hover:text-navy"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="0"
                    inputMode="numeric"
                    value={it.grams}
                    onChange={(e) => onUpdateGrams(meal.id, it.key, e.target.value)}
                    aria-label={`Gramos de ${it.nombre}`}
                    className="w-12 border-0 bg-transparent px-0 py-1 text-center text-xs font-bold text-navy focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    onClick={() => onUpdateGrams(meal.id, it.key, grams + STEP)}
                    aria-label={`Añadir ${STEP} g de ${it.nombre}`}
                    className="flex h-7 w-7 items-center justify-center text-slate-400 transition hover:text-navy"
                  >
                    +
                  </button>
                </div>
                <span className="text-[11px] text-text-secondary">g</span>

                <span className="w-14 shrink-0 text-right text-[11px] font-semibold tabular-nums text-orange-dark">
                  {Math.round(scaleFood(it, it.grams).kcal)} kcal
                </span>
                <button
                  type="button"
                  onClick={() => onRemove(meal.id, it.key)}
                  className="ml-1 flex h-7 w-7 items-center justify-center rounded-full text-text-secondary transition hover:bg-red-50 hover:text-red-500"
                  aria-label={`Quitar ${it.nombre}`}
                >
                  ✕
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {items.length > 0 && (
        <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-text-secondary">
          <span>
            Total: <strong className="text-navy">{Math.round(totals.kcal)} kcal</strong>
          </span>
          <span className="tabular-nums">
            P {Math.round(totals.protein)}g · C {Math.round(totals.carbs)}g · G {Math.round(totals.fat)}g
          </span>
        </div>
      )}
    </div>
  )
}
