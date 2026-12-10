import { DIAS_SEMANA, diaLabel } from './routines'
import { MEALS } from './macros'

export function formatRoutineText(routineEntries) {
  const lines = []
  DIAS_SEMANA.forEach((dia) => {
    const items = routineEntries
      .filter((e) => Number(e.dia_semana) === dia.value)
      .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
    if (items.length === 0) return
    lines.push(`${dia.label}:`)
    items.forEach((it) => {
      const notas = it.notas_entrenador ? ` (${it.notas_entrenador})` : ''
      lines.push(`  - ${it.ejercicios?.nombre} — ${it.series_objetivo}×${it.reps_objetivo ?? '?'}${notas}`)
    })
  })
  return lines.join('\n')
}

// Las kcal de `foods` van por 100 g. Solo se pueden calcular si la cantidad
// está en gramos (o ml, que se aproxima igual). Con otras unidades no.
const PER_100_UNITS = ['g', 'ml']

function itemKcal(it) {
  const unidad = it.unidad || 'g'
  if (!PER_100_UNITS.includes(unidad)) return null
  return Math.round((it.foods?.calorias || 0) * (Number(it.cantidad_g) || 0) / 100)
}

// Cuenta para el total del día "base": opción 1 (o sin opción) y válido
// todos los días. Así no se suman las alternativas (opción 2, 3...) ni los
// días concretos, que inflaban el total.
const countsForTotal = (it) => (!it.opcion || Number(it.opcion) === 1) && !it.dia_semana

export function formatDietText(dietEntries) {
  const lines = []
  let totalKcal = 0
  let skipped = 0

  MEALS.forEach((meal) => {
    const items = dietEntries.filter((e) => e.momento_dia === meal.id)
    if (items.length === 0) return
    lines.push(`${meal.label}:`)
    items.forEach((it) => {
      const unidad = it.unidad || 'g'
      const kcal = itemKcal(it)

      const extras = []
      if (it.dia_semana) extras.push(diaLabel(it.dia_semana))
      if (it.opcion && Number(it.opcion) > 1) extras.push(`opción ${it.opcion}`)
      const extraText = extras.length ? ` [${extras.join(' · ')}]` : ''

      const kcalText = kcal === null ? '' : ` — ${kcal} kcal`
      lines.push(`  - ${it.foods?.nombre} (${it.cantidad_g}${unidad})${kcalText}${extraText}`)

      if (countsForTotal(it)) {
        if (kcal === null) skipped += 1
        else totalKcal += kcal
      }
    })
  })

  lines.push('')
  lines.push(`Total aprox. (opción 1, todos los días): ${totalKcal} kcal`)
  if (skipped > 0) {
    lines.push(`(${skipped} ${skipped === 1 ? 'alimento' : 'alimentos'} en unidades sin kcal calculadas)`)
  }
  return lines.join('\n')
}
