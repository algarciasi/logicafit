import { supabase } from './supabaseClient'

// Acepta "80,5" además de "80.5" (teclados en español). Vacío → null.
function toNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const n = Number(String(value).replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

export async function listExerciseHistory(clientId, ejercicioId, limit = 5) {
  const { data, error } = await supabase
    .from('progreso_ejercicios')
    .select('id, peso_kg, reps, serie_numero, created_at')
    .eq('client_id', clientId)
    .eq('ejercicio_id', ejercicioId)
    .order('created_at', { ascending: false })
    .limit(limit)
  return { entries: data || [], error }
}

// Mejor peso registrado en un ejercicio (para detectar récords)
export async function getExerciseBest(clientId, ejercicioId) {
  const { data, error } = await supabase
    .from('progreso_ejercicios')
    .select('peso_kg')
    .eq('client_id', clientId)
    .eq('ejercicio_id', ejercicioId)
    .order('peso_kg', { ascending: false })
    .limit(1)
  return { best: data?.[0] ? Number(data[0].peso_kg) || 0 : 0, error }
}

export async function addProgressEntry({ clientId, ejercicioId, pesoKg, reps, serieNumero, rutinaId }) {
  const { data, error } = await supabase
    .from('progreso_ejercicios')
    .insert({
      client_id: clientId,
      ejercicio_id: ejercicioId,
      peso_kg: toNumber(pesoKg),
      reps: toNumber(reps),
      serie_numero: toNumber(serieNumero),
      rutina_id: rutinaId ?? null,
    })
    .select()
    .single()
  return { entry: data, error }
}
/*
  Datos para la gráfica de "Rendimiento" del cliente:
  el mayor peso levantado en cada ejercicio, día a día.
  Devuelve [{ fecha: 'YYYY-MM-DD', created_at, 'Press banca': 80, ... }]
*/
const PAGE_SIZE = 1000

export async function listExerciseProgressForCharts(clientId) {
  // 1. Todos los registros (por páginas: Supabase devuelve máx. 1000 filas)
  const rows = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from('progreso_ejercicios')
      .select('ejercicio_id, peso_kg, created_at')
      .eq('client_id', clientId)
      .order('created_at', { ascending: true })
      .range(from, from + PAGE_SIZE - 1)

    if (error) return { entries: [], error }
    rows.push(...(data || []))
    if (!data || data.length < PAGE_SIZE) break
  }

  // 2. Nombres de los ejercicios (también los que ya no están en su rutina)
  const ids = [...new Set(rows.map((r) => r.ejercicio_id).filter(Boolean))]
  const names = {}
  if (ids.length > 0) {
    const { data: exercises, error } = await supabase
      .from('ejercicios')
      .select('id, nombre')
      .in('id', ids)
    if (error) return { entries: [], error }
    ;(exercises || []).forEach((e) => {
      names[e.id] = e.nombre
    })
  }

  // 3. Agrupar por día con el peso máximo de cada ejercicio
  const byDate = {}
  rows.forEach((r) => {
    const peso = Number(r.peso_kg)
    const name = names[r.ejercicio_id]
    if (!name || !Number.isFinite(peso) || peso <= 0) return
    const day = String(r.created_at).slice(0, 10)
    if (!byDate[day]) byDate[day] = { fecha: day, created_at: day }
    byDate[day][name] = Math.max(byDate[day][name] || 0, peso)
  })

  return { entries: Object.values(byDate), error: null }
}

/*
  Últimos registros del cuaderno de un cliente, con el nombre del ejercicio,
  agrupados por día (lo más reciente primero). Para el panel del entrenador.
  Devuelve [{ day: 'YYYY-MM-DD', exercises: [{ nombre, sets: [{serie, peso, reps}] }] }]
*/
export async function listRecentExerciseLogs(clientId, limit = 300) {
  const { data, error } = await supabase
    .from('progreso_ejercicios')
    .select('id, ejercicio_id, peso_kg, reps, serie_numero, created_at')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) return { sessions: [], error }
  const rows = data || []

  const ids = [...new Set(rows.map((r) => r.ejercicio_id).filter(Boolean))]
  const names = {}
  if (ids.length > 0) {
    const { data: exercises, error: namesError } = await supabase
      .from('ejercicios')
      .select('id, nombre')
      .in('id', ids)
    if (namesError) return { sessions: [], error: namesError }
    ;(exercises || []).forEach((e) => {
      names[e.id] = e.nombre
    })
  }

  const byDay = new Map()
  rows.forEach((r) => {
    const day = String(r.created_at).slice(0, 10)
    if (!byDay.has(day)) byDay.set(day, new Map())
    const exercises = byDay.get(day)
    const key = r.ejercicio_id ?? 'sin-ejercicio'
    if (!exercises.has(key)) {
      exercises.set(key, { nombre: names[r.ejercicio_id] || 'Ejercicio eliminado', sets: [] })
    }
    exercises.get(key).sets.push({
      id: r.id,
      serie: r.serie_numero,
      peso: r.peso_kg,
      reps: r.reps,
    })
  })

  const sessions = [...byDay.entries()].map(([day, exercises]) => ({
    day,
    exercises: [...exercises.values()].map((ex) => ({
      ...ex,
      sets: ex.sets.sort((a, b) => (Number(a.serie) || 0) - (Number(b.serie) || 0)),
    })),
  }))

  return { sessions, error: null }
}
