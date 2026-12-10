import { supabase } from './supabaseClient'

// Acepta "1,5" además de "1.5" (teclados en español)
function toNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const n = Number(String(value).replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

const DIET_SELECT =
  'id, momento_dia, dia_semana, opcion, cantidad_g, unidad, notas, food_id, foods(id, nombre, calorias, proteinas, carbos, grasas, url_compra, supermercado)'

export async function listClientDiet(clientId) {
  const { data, error } = await supabase
    .from('diets')
    .select(DIET_SELECT)
    .eq('client_id', clientId)
    .order('momento_dia', { ascending: true })
    .order('opcion', { ascending: true })
    .order('id', { ascending: true })

  return { entries: data || [], error }
}

export async function addDietEntry({
  clientId,
  foodId,
  momentoDia,
  diaSemana,
  opcion,
  cantidadG,
  unidad,
  notas,
}) {
  const { data, error } = await supabase
    .from('diets')
    .insert({
      client_id: clientId,
      food_id: foodId,
      momento_dia: momentoDia,
      dia_semana: diaSemana ?? null,
      opcion: opcion ?? 1,
      cantidad_g: toNumber(cantidadG),
      unidad: unidad || 'g',
      notas: notas?.trim() || null,
    })
    .select(DIET_SELECT)
    .single()

  return { entry: data, error }
}

export async function updateDietEntry(
  id,
  {
    foodId,
    momentoDia,
    diaSemana,
    opcion,
    cantidadG,
    unidad,
    notas,
  },
) {
  const { data, error } = await supabase
    .from('diets')
    .update({
      food_id: foodId,
      momento_dia: momentoDia,
      dia_semana: diaSemana ?? null,
      opcion: opcion ?? 1,
      cantidad_g: toNumber(cantidadG),
      unidad: unidad || 'g',
      notas: notas?.trim() || null,
    })
    .eq('id', id)
    .select(DIET_SELECT)
    .single()

  return { entry: data, error }
}

export async function deleteDietEntry(id) {
  const { data, error } = await supabase
    .from('diets')
    .delete()
    .eq('id', id)
    .select()

  if (error) return { error }

  if (!data || data.length === 0) {
    return {
      error: {
        message:
          'No se ha borrado ninguna fila (0 filas afectadas). Revisa los permisos/RLS de la tabla diets en Supabase.',
      },
    }
  }

  return { error: null }
}
