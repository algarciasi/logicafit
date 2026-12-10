import { supabase } from './supabaseClient'

const FOOD_COLUMNS = 'id, nombre, calorias, proteinas, carbos, grasas, url_compra, supermercado'

// Supabase devuelve como máximo 1000 filas por petición. Si la base de
// alimentos crece por encima de eso, los que van detrás (por orden
// alfabético) desaparecían sin avisar. Se piden por páginas hasta tenerlos todos.
const PAGE_SIZE = 1000

export async function listAllFoods() {
  const foods = []

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from('foods')
      .select(FOOD_COLUMNS)
      .order('nombre', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE_SIZE - 1)

    if (error) return { foods, error }

    foods.push(...(data || []))
    if (!data || data.length < PAGE_SIZE) break
  }

  return { foods, error: null }
}
