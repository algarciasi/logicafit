import { useEffect, useState } from 'react'
import { scaleFood } from '../../lib/generatePdf'
import { EASE_OUT, usePrefersReducedMotion } from '../../hooks/useMotion'

// Acepta los dos formatos de objetivo: { calories, protein, carbs, fat }
// y el de la calculadora pública { kcal, p, c, f }. Antes solo el primero,
// y en la calculadora salía "obj. NaN".
function normalizeTarget(target = {}) {
  return {
    calories: target.calories ?? target.kcal ?? 0,
    protein: target.protein ?? target.p ?? 0,
    carbs: target.carbs ?? target.c ?? 0,
    fat: target.fat ?? target.f ?? 0,
  }
}

/* Estado respecto al objetivo: por debajo, en rango (±10 %) o pasado */
function getStatus(value, target) {
  if (!target) return 'empty'
  const ratio = value / target
  if (ratio > 1.1) return 'over'
  if (ratio >= 0.9) return 'ok'
  return 'under'
}

const STATUS = {
  under: { bar: 'bg-white/40', text: 'text-white', label: null },
  ok: { bar: 'bg-emerald-400', text: 'text-emerald-300', label: 'En objetivo' },
  over: { bar: 'bg-red-400', text: 'text-red-300', label: 'Superado' },
  empty: { bar: 'bg-white/40', text: 'text-white', label: null },
}

function TotalField({ label, value, targetValue, unit, delay }) {
  const reduced = usePrefersReducedMotion()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const status = getStatus(value, targetValue)
  const style = STATUS[status]
  const pct = targetValue > 0 ? (value / targetValue) * 100 : 0

  return (
    <div>
      <p className={`font-display text-2xl font-extrabold tabular-nums transition-colors duration-500 ${style.text}`}>
        {Math.round(value)}
        <span className="text-sm">{unit}</span>
      </p>
      <p className="text-[11px] text-slate-300">
        {label} <span className="text-slate-400">/ {Math.round(targetValue)}{unit}</span>
      </p>

      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${style.bar}`}
          style={{
            width: ready ? `${Math.min(100, pct)}%` : '0%',
            transition: reduced
              ? 'none'
              : `width 700ms ${EASE_OUT} ${delay}ms, background-color 400ms ease`,
          }}
        />
      </div>

      <p className={`mt-1.5 h-4 text-[10px] font-bold uppercase tracking-wide ${style.text}`}>
        {style.label}
      </p>
    </div>
  )
}

export default function DailyTotals({ target, mealItems }) {
  const goal = normalizeTarget(target)

  const totals = Object.values(mealItems)
    .flat()
    .reduce(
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

  const fields = [
    { label: 'Kcal', value: totals.kcal, targetValue: goal.calories, unit: '' },
    { label: 'Proteína', value: totals.protein, targetValue: goal.protein, unit: 'g' },
    { label: 'Carbohidratos', value: totals.carbs, targetValue: goal.carbs, unit: 'g' },
    { label: 'Grasas', value: totals.fat, targetValue: goal.fat, unit: 'g' },
  ]

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-display text-sm font-bold text-white">
          Total del día
          <span className="ml-2 font-sans text-xs font-medium text-slate-400">
            (todos los alimentos añadidos)
          </span>
        </p>
        <p className="text-[11px] text-slate-400">Verde = dentro del ±10 % del objetivo</p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-4">
        {fields.map((f, i) => (
          <TotalField key={f.label} {...f} delay={i * 90} />
        ))}
      </div>
    </div>
  )
}
