import { GOAL_LABELS } from './macros'
import { OBJETIVOS } from './clients'

const FALLBACK_LABELS = {
  perdida_peso: 'Pérdida de peso',
  ganancia_muscular: 'Ganancia muscular',
  recomposicion: 'Recomposición corporal',
  mantenimiento: 'Mantenimiento',
  rendimiento: 'Rendimiento deportivo',
  running: 'Running',
}

/*
  Traduce el slug del objetivo de la base de datos a texto legible.
  Fuente principal: OBJETIVOS de clients.js (lo que se elige en el admin).
*/
export function formatObjetivo(slug) {
  if (!slug) return ''
  const fromClients = OBJETIVOS.find((o) => o.value === slug)?.label
  if (fromClients) return fromClients
  if (GOAL_LABELS && GOAL_LABELS[slug]) return GOAL_LABELS[slug]
  return FALLBACK_LABELS[slug] || slug.replace(/_/g, ' ')
}
