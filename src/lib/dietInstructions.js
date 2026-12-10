import { supabase } from './supabaseClient'

const SELECT =
  'id, client_id, momento_dia, dia_semana, opcion, indicaciones, created_at, updated_at'

export async function listClientDietInstructions(clientId) {
  const { data, error } = await supabase
    .from('dieta_indicaciones')
    .select(SELECT)
    .eq('client_id', clientId)
    .order('created_at', { ascending: true })

  return {
    instructions: data || [],
    error,
  }
}

export async function addDietInstruction({
  clientId,
  momentoDia = null,
  diaSemana = null,
  opcion = null,
  indicaciones,
}) {
  const { data, error } = await supabase
    .from('dieta_indicaciones')
    .insert({
      client_id: clientId,
      momento_dia: momentoDia || null,
      dia_semana: diaSemana ?? null,
      opcion: opcion ?? null,
      indicaciones: (indicaciones || '').trim(),
      updated_at: new Date().toISOString(),
    })
    .select(SELECT)
    .single()

  return {
    instruction: data,
    error,
  }
}

export async function updateDietInstruction(
  id,
  {
    momentoDia = null,
    diaSemana = null,
    opcion = null,
    indicaciones,
  },
) {
  const { data, error } = await supabase
    .from('dieta_indicaciones')
    .update({
      momento_dia: momentoDia || null,
      dia_semana: diaSemana ?? null,
      opcion: opcion ?? null,
      indicaciones: (indicaciones || '').trim(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select(SELECT)
    .single()

  return {
    instruction: data,
    error,
  }
}

export async function deleteDietInstruction(id) {
  const { data, error } = await supabase
    .from('dieta_indicaciones')
    .delete()
    .eq('id', id)
    .select('id')

  if (error) return { error }

  // Si RLS lo bloquea, Supabase no da error: borra 0 filas en silencio
  if (!data || data.length === 0) {
    return {
      error: {
        message:
          'No se ha borrado ninguna fila (0 filas afectadas). Revisa los permisos/RLS de la tabla dieta_indicaciones en Supabase.',
      },
    }
  }

  return { error: null }
}
