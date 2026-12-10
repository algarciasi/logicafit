import { supabase } from './supabaseClient'

/*
  Check-ins semanales. Uno por cliente y semana (la semana empieza el lunes).
*/

// Lunes de la semana de una fecha, como 'YYYY-MM-DD' en hora local
export function weekStart(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = d.getDay() === 0 ? 7 : d.getDay() // 1 = lunes … 7 = domingo
  d.setDate(d.getDate() - (day - 1))
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}

/*
  Día del check-in: el DOMINGO, para valorar la semana completa.
  El lunes queda como día de margen por si se le pasó: lo que envíe el
  lunes cuenta para la semana que acaba de terminar.
  (0 = domingo … 6 = sábado)
*/
export const CHECKIN_DAY = 0
export const GRACE_NEXT_DAY = true

export function isCheckinOpen(date = new Date()) {
  const day = date.getDay()
  return day === CHECKIN_DAY || (GRACE_NEXT_DAY && day === (CHECKIN_DAY + 1) % 7)
}

// Semana a la que pertenece un check-in enviado en `date`
export function checkinWeek(date = new Date()) {
  if (GRACE_NEXT_DAY && date.getDay() === (CHECKIN_DAY + 1) % 7) {
    const yesterday = new Date(date)
    yesterday.setDate(date.getDate() - 1)
    return weekStart(yesterday)
  }
  return weekStart(date)
}

// Próximo día de check-in (hoy incluido)
export function nextCheckinDate(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  while (d.getDay() !== CHECKIN_DAY) d.setDate(d.getDate() + 1)
  return d
}

// Las preguntas de 1 a 5. `invert`: aquí 5 es lo malo (estrés, hambre)
export const CHECKIN_SCALES = [
  { key: 'entreno', label: 'Entrenamientos', question: '¿Cuánto has cumplido los entrenos?', low: 'Nada', high: 'Todos' },
  { key: 'dieta', label: 'Alimentación', question: '¿Cuánto has seguido la dieta?', low: 'Poco', high: 'Al 100 %' },
  { key: 'sueno', label: 'Sueño', question: '¿Qué tal has dormido?', low: 'Fatal', high: 'Genial' },
  { key: 'energia', label: 'Energía', question: '¿Cómo has ido de energía?', low: 'Sin pilas', high: 'A tope' },
  { key: 'estres', label: 'Estrés', question: '¿Cuánto estrés has tenido?', low: 'Nada', high: 'Mucho', invert: true },
  { key: 'hambre', label: 'Hambre', question: '¿Cuánta hambre has pasado?', low: 'Nada', high: 'Mucha', invert: true },
]

const COLUMNS =
  'id, client_id, semana, entreno, dieta, sueno, energia, estres, hambre, peso, logro, dificultad, comentario, respuesta, revisado_at, created_at'

/*
  Semáforo de un check-in: media de las escalas (invertidas las que van
  al revés). >= 3,8 bien · >= 2,8 regular · por debajo, en riesgo.
*/
export function checkinScore(c) {
  const values = CHECKIN_SCALES.map(({ key, invert }) => {
    const v = Number(c?.[key])
    if (!(v >= 1 && v <= 5)) return null
    return invert ? 6 - v : v
  }).filter((v) => v !== null)
  if (values.length === 0) return { avg: null, level: 'unknown' }
  const avg = values.reduce((a, b) => a + b, 0) / values.length
  return { avg, level: avg >= 3.8 ? 'good' : avg >= 2.8 ? 'warn' : 'risk' }
}

const toNumber = (value) => {
  if (value === null || value === undefined || value === '') return null
  const n = Number(String(value).replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

/* ---------- Cliente ---------- */

export async function listMyCheckins(clientId, limit = 6) {
  const { data, error } = await supabase
    .from('checkins')
    .select(COLUMNS)
    .eq('client_id', clientId)
    .order('semana', { ascending: false })
    .limit(limit)
  return { checkins: data || [], error }
}

export async function addCheckin(clientId, answers) {
  if (!isCheckinOpen()) {
    return { checkin: null, error: { message: 'El check-in se rellena los domingos.' } }
  }
  const row = { client_id: clientId, semana: checkinWeek() }
  CHECKIN_SCALES.forEach(({ key }) => {
    row[key] = toNumber(answers[key])
  })
  row.peso = toNumber(answers.peso)
  ;['logro', 'dificultad', 'comentario'].forEach((k) => {
    const v = String(answers[k] || '').trim()
    row[k] = v ? v.slice(0, 1000) : null
  })

  const { data, error } = await supabase.from('checkins').insert(row).select(COLUMNS).single()

  // Ya existe el de esta semana (doble toque, dos pestañas…)
  if (error?.code === '23505') {
    return { checkin: null, error: { message: 'Ya has enviado el check-in de esta semana.' } }
  }
  return { checkin: data, error }
}

/* ---------- Admin ---------- */

export async function listClientCheckins(clientId, limit = 12) {
  const { data, error } = await supabase
    .from('checkins')
    .select(COLUMNS)
    .eq('client_id', clientId)
    .order('semana', { ascending: false })
    .limit(limit)
  return { checkins: data || [], error }
}

// Check-ins sin revisar de todos los clientes, con el nombre de cada uno
export async function listPendingCheckins() {
  const { data, error } = await supabase
    .from('checkins')
    .select(COLUMNS)
    .is('revisado_at', null)
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) return { checkins: [], error }

  const ids = [...new Set((data || []).map((c) => c.client_id))]
  const names = {}
  if (ids.length > 0) {
    const { data: clients } = await supabase.from('clients').select('id, full_name, email').in('id', ids)
    ;(clients || []).forEach((c) => {
      names[c.id] = c.full_name || c.email
    })
  }
  return {
    checkins: (data || []).map((c) => ({ ...c, client_name: names[c.client_id] || 'Cliente' })),
    error: null,
  }
}

// Responder (opcional) y marcar como revisado. Comprueba que se ha
// actualizado de verdad: con RLS mal configurado Supabase no da error,
// simplemente no cambia nada.
export async function reviewCheckin(id, respuesta) {
  const text = String(respuesta || '').trim()
  const { data, error } = await supabase
    .from('checkins')
    .update({ respuesta: text || null, revisado_at: new Date().toISOString() })
    .eq('id', id)
    .select(COLUMNS)
  if (error) return { checkin: null, error }
  if (!data || data.length === 0) {
    return { checkin: null, error: { message: 'No se pudo guardar (revisa los permisos de la tabla checkins).' } }
  }
  return { checkin: data[0], error: null }
}
