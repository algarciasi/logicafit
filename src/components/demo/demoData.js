// Datos de ejemplo para la demo pública — misma forma que los datos reales de Supabase,
// para que la demo enseñe exactamente la interfaz real, no una versión distinta.
//
// Las fechas fijas se quedan en el pasado con el tiempo; las pestañas de la
// demo ya lo tienen en cuenta (revisión y vigencia se recalculan desde hoy).

export const demoClient = {
  full_name: 'Alberto García',
  email: 'demo@logicafit.com',
  objetivo_entrenamiento: 'recomposicion',
  tipo_plan: 'Método Lógica',
  plan_vigente_hasta: '2026-12-20',
  proxima_revision: '2026-09-14',
  edad: 34,
  altura: 178,
  peso: 78.4,
  created_at: '2026-03-12',
}

export const demoRoutineEntries = [
  // Lunes · pierna + empuje
  {
    id: 1,
    dia_semana: 1,
    orden: 1,
    series_objetivo: 4,
    reps_objetivo: 5,
    notas_entrenador: 'Primera serie al 85-88%, el resto a -10%. Controla la bajada',
    ejercicios: { nombre: 'Sentadilla con barra', grupo_muscular: 'Pierna' },
  },
  {
    id: 2,
    dia_semana: 1,
    orden: 2,
    series_objetivo: 3,
    reps_objetivo: 10,
    notas_entrenador: 'Última serie a dropset',
    ejercicios: { nombre: 'Press banca mancuernas', grupo_muscular: 'Pectoral' },
  },
  {
    id: 6,
    dia_semana: 1,
    orden: 3,
    series_objetivo: 3,
    reps_objetivo: 12,
    notas_entrenador: 'Pausa de 1 s abajo',
    ejercicios: { nombre: 'Prensa inclinada', grupo_muscular: 'Pierna' },
  },
  // Miércoles · cadena posterior + tirón
  {
    id: 3,
    dia_semana: 3,
    orden: 1,
    series_objetivo: 3,
    reps_objetivo: 6,
    notas_entrenador: 'Tempo 3-1-1: tres segundos bajando',
    ejercicios: { nombre: 'Peso muerto rumano', grupo_muscular: 'Femoral' },
  },
  {
    id: 4,
    dia_semana: 3,
    orden: 2,
    series_objetivo: 3,
    reps_objetivo: 12,
    notas_entrenador: 'Escápulas atrás y abajo',
    ejercicios: { nombre: 'Remo en polea', grupo_muscular: 'Espalda' },
  },
  {
    id: 7,
    dia_semana: 3,
    orden: 3,
    series_objetivo: 3,
    reps_objetivo: 8,
    notas_entrenador: 'Si haces más de 10 limpias, añade lastre',
    ejercicios: { nombre: 'Dominadas', grupo_muscular: 'Espalda' },
  },
  // Viernes · hombro + core
  {
    id: 5,
    dia_semana: 5,
    orden: 1,
    series_objetivo: 4,
    reps_objetivo: 5,
    notas_entrenador: 'Core firme, sin arquear la zona lumbar',
    ejercicios: { nombre: 'Press militar de pie', grupo_muscular: 'Hombro' },
  },
  {
    id: 8,
    dia_semana: 5,
    orden: 2,
    series_objetivo: 3,
    reps_objetivo: 15,
    notas_entrenador: 'Sube hasta la altura del hombro, sin impulso',
    ejercicios: { nombre: 'Elevaciones laterales', grupo_muscular: 'Hombro' },
  },
]

/*
  `supermercado` alimenta la lista de la compra de la pestaña Extras.
  La comida tiene dos opciones para enseñar cómo se reparten las
  cantidades semanales (cada opción cuenta la mitad de los días).
*/
export const demoDietEntries = [
  {
    id: 1,
    momento_dia: 'desayuno',
    cantidad_g: 80,
    foods: { nombre: 'Copos de avena', calorias: 372, proteinas: 13.5, carbos: 59, grasas: 7, supermercado: 'Mercadona' },
  },
  {
    id: 2,
    momento_dia: 'desayuno',
    cantidad_g: 250,
    unidad: 'ml',
    foods: { nombre: 'Leche semidesnatada', calorias: 46, proteinas: 3.2, carbos: 4.7, grasas: 1.6, supermercado: 'Mercadona' },
  },
  {
    id: 9,
    momento_dia: 'almuerzo',
    cantidad_g: 125,
    foods: { nombre: 'Yogur griego natural', calorias: 97, proteinas: 9, carbos: 4, grasas: 5, supermercado: 'Lidl' },
  },
  {
    id: 3,
    momento_dia: 'comida',
    cantidad_g: 180,
    opcion: 1,
    foods: { nombre: 'Pechuga de pollo', calorias: 108, proteinas: 22, carbos: 1, grasas: 2, supermercado: 'Mercadona' },
  },
  {
    id: 10,
    momento_dia: 'comida',
    cantidad_g: 200,
    opcion: 2,
    foods: { nombre: 'Lomo de merluza', calorias: 82, proteinas: 17.5, carbos: 0, grasas: 1.3, supermercado: 'Lidl' },
  },
  {
    id: 4,
    momento_dia: 'comida',
    cantidad_g: 80,
    foods: { nombre: 'Arroz basmati', calorias: 347, proteinas: 6.5, carbos: 78, grasas: 0.8, supermercado: 'Mercadona' },
  },
  {
    id: 5,
    momento_dia: 'comida',
    cantidad_g: 10,
    unidad: 'ml',
    foods: { nombre: 'Aceite de oliva virgen extra', calorias: 884, proteinas: 0, carbos: 0, grasas: 100, supermercado: 'Mercadona' },
  },
  {
    // Antes eran "1 g" de manzana (medio kcal): ahora una pieza media en gramos
    id: 6,
    momento_dia: 'merienda',
    cantidad_g: 180,
    foods: { nombre: 'Manzana roja', calorias: 52, proteinas: 0.3, carbos: 14, grasas: 0.2, supermercado: 'Mercadona' },
  },
  {
    id: 11,
    momento_dia: 'merienda',
    cantidad_g: 30,
    unidad: 'g',
    foods: { nombre: 'Proteína whey', calorias: 380, proteinas: 78, carbos: 6, grasas: 5, supermercado: 'Suplementación' },
  },
  {
    id: 7,
    momento_dia: 'cena',
    cantidad_g: 150,
    foods: { nombre: 'Salmón', calorias: 208, proteinas: 20, carbos: 0, grasas: 13, supermercado: 'Lidl' },
  },
  {
    id: 8,
    momento_dia: 'cena',
    cantidad_g: 200,
    foods: { nombre: 'Patata', calorias: 77, proteinas: 2, carbos: 17, grasas: 0.1, supermercado: 'Lidl' },
  },
]

// Coherente con demoClient (78,4 kg hoy). Antes empezaba en 64 kg.
export const demoProgressEntries = [
  { created_at: '2026-06-01', peso: 81.6, cintura: 88, pecho: 101 },
  { created_at: '2026-06-15', peso: 80.9, cintura: 86.5, pecho: 101 },
  { created_at: '2026-07-01', peso: 80.1, cintura: 85, pecho: 101.5 },
  { created_at: '2026-07-15', peso: 79.2, cintura: 84, pecho: 102 },
  { created_at: '2026-08-01', peso: 78.4, cintura: 82.5, pecho: 102 },
]

export const demoStravaActivities = [
  { id: 1, nombre: 'Rodaje matutino', tipo: 'Run', distancia_m: 6200, duracion_s: 1860, fecha: '2026-08-04' },
  { id: 2, nombre: 'Fuerza · Tren superior', tipo: 'WeightTraining', distancia_m: 0, duracion_s: 3120, fecha: '2026-08-02' },
  { id: 3, nombre: 'Serie de cuestas', tipo: 'Run', distancia_m: 4800, duracion_s: 1740, fecha: '2026-07-30' },
]
