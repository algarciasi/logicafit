/*
  Contenido del plan gratuito descargable (volumen y definición).
  Todo el texto profesional está aquí para que Alberto lo pueda revisar
  y cambiar sin tocar el diseño del PDF ni la página.
*/

export const FREE_PLANS = {
  volumen: {
    id: 'volumen',
    name: 'Volumen',
    tagline: 'Ganar músculo sin acumular grasa de más',
    goal: 'ganar', // ajuste calórico de calcMacros: +10 %
    days: 3,
    weeks: 8,
    split: 'Cuerpo completo · 3 días',
    schedule: 'Lunes, miércoles y viernes (o tres días con al menos uno de descanso entre ellos). Cada músculo se entrena tres veces por semana.',
    bullets: [
      'Rutina de cuerpo completo de 3 días para 8 semanas',
      'Calorías y macros calculados con tus datos',
      'Ejemplo de menú diario con cantidades',
      'Cómo progresar semana a semana',
    ],
    workouts: [
      {
        title: 'Día 1 · Cuerpo completo A',
        exercises: [
          ['Sentadilla con barra', '4', '6-8', 'Profundidad que controles sin perder la espalda'],
          ['Press banca con barra', '4', '6-8', 'Controla la bajada, pausa breve en el pecho'],
          ['Remo con barra', '3', '8-10', 'Espalda neutra, tira hacia el ombligo'],
          ['Elevaciones laterales', '3', '12-15', ''],
          ['Curl de bíceps con barra', '2', '10-12', ''],
          ['Extensión de tríceps en polea', '2', '10-12', ''],
        ],
      },
      {
        title: 'Día 2 · Cuerpo completo B',
        exercises: [
          ['Peso muerto rumano', '3', '6-8', 'Cadera atrás, barra pegada a las piernas'],
          ['Press militar de pie', '3', '6-8', 'Glúteos y abdomen apretados'],
          ['Dominadas (o jalón)', '4', '6-10', 'Asistidas si hace falta'],
          ['Prensa de piernas', '3', '10-12', ''],
          ['Curl femoral', '3', '10-12', ''],
          ['Gemelo de pie', '3', '10-15', 'Pausa de 1 s arriba y abajo'],
        ],
      },
      {
        title: 'Día 3 · Cuerpo completo C',
        exercises: [
          ['Hip thrust', '3', '8-10', 'Pausa de 1 s arriba'],
          ['Press inclinado con mancuernas', '4', '8-12', ''],
          ['Remo en polea baja', '3', '10-12', ''],
          ['Sentadilla búlgara', '3', '8-10 / pierna', ''],
          ['Face pull', '2', '12-15', ''],
          ['Curl martillo', '2', '10-12', ''],
          ['Press francés', '2', '10-12', ''],
        ],
      },
    ],
    trainingNotes: [
      'Intensidad: termina cada serie dejando 1-3 repeticiones en reserva (podrías hacer 1-3 más, pero no muchas más).',
      'Progresión doble: cuando hagas todas las series en el máximo del rango de repeticiones, sube el peso lo mínimo (1-2,5 kg) y vuelve al mínimo del rango.',
      'Descansos: 2-3 minutos en los ejercicios grandes (sentadilla, press, remo) y 1-2 minutos en el resto.',
      'Calienta con 2-3 series ligeras del primer ejercicio de cada día.',
    ],
    nutritionNotes: [
      'Un superávit pequeño basta: si ganas más de 0,5 % de tu peso al mes de forma sostenida, baja unas 150 kcal.',
      'Pésate 3-4 mañanas por semana en ayunas y fíjate en la media semanal, no en el dato de un día.',
      'Reparte la proteína en 3-5 tomas a lo largo del día.',
    ],
  },

  definicion: {
    id: 'definicion',
    name: 'Definición',
    tagline: 'Perder grasa manteniendo el músculo',
    goal: 'perder', // ajuste calórico de calcMacros: −15 %
    days: 3,
    weeks: 8,
    split: 'Cuerpo completo · 3 días',
    schedule: 'Lunes, miércoles y viernes. Los días sin pesas, camina: apunta a 8.000-10.000 pasos diarios.',
    bullets: [
      'Rutina de cuerpo completo de 3 días para 8 semanas',
      'Déficit calórico moderado calculado con tus datos',
      'Ejemplo de menú diario con cantidades',
      'Cómo mantener el músculo mientras bajas grasa',
    ],
    workouts: [
      {
        title: 'Día 1 · Cuerpo completo A',
        exercises: [
          ['Sentadilla con barra', '3', '6-8', 'Mantén los pesos: es la señal para conservar músculo'],
          ['Press banca con barra', '3', '6-8', ''],
          ['Remo con barra', '3', '8-10', ''],
          ['Curl femoral', '2', '10-12', ''],
          ['Elevaciones laterales', '2', '12-15', ''],
          ['Plancha abdominal', '3', '30-45 s', ''],
        ],
      },
      {
        title: 'Día 2 · Cuerpo completo B',
        exercises: [
          ['Peso muerto rumano', '3', '6-8', ''],
          ['Press militar de pie', '3', '6-8', ''],
          ['Jalón al pecho', '3', '8-10', ''],
          ['Zancadas caminando', '2', '10 / pierna', ''],
          ['Curl de bíceps con mancuernas', '2', '10-12', ''],
          ['Extensión de tríceps en polea', '2', '10-12', ''],
        ],
      },
      {
        title: 'Día 3 · Cuerpo completo C',
        exercises: [
          ['Prensa de piernas', '3', '8-10', ''],
          ['Press inclinado con mancuernas', '3', '8-10', ''],
          ['Remo en polea baja', '3', '10-12', ''],
          ['Hip thrust', '2', '10-12', ''],
          ['Face pull', '2', '12-15', ''],
          ['Gemelo de pie', '2', '12-15', ''],
        ],
      },
    ],
    trainingNotes: [
      'El objetivo en definición es mantener la fuerza: si los pesos se sostienen, estás conservando músculo.',
      'Intensidad: deja 1-3 repeticiones en reserva en cada serie. No hace falta llegar al fallo.',
      'Descansos: 2-3 minutos en los ejercicios grandes y 1-2 minutos en el resto.',
      'Los pasos diarios suman más gasto que una sesión de cardio y cansan mucho menos.',
    ],
    nutritionNotes: [
      'Ritmo razonable: perder entre el 0,5 % y el 1 % de tu peso por semana. Si bajas más rápido, come un poco más.',
      'Pésate 3-4 mañanas por semana en ayunas y compara medias semanales.',
      'La proteína alta (unos 2 g por kg) es lo que más ayuda a no perder músculo en déficit.',
      'Prioriza verdura, fruta y alimentos poco procesados: sacian más con menos calorías.',
    ],
  },
}

/*
  Menú de ejemplo. Las cantidades se escalan para que el total del día
  coincida con las calorías de cada persona. Valores por 100 g (o por
  unidad si `per: 'ud'`).
*/
export const EXAMPLE_DAY = [
  {
    meal: 'Desayuno',
    foods: [
      { name: 'Copos de avena', g: 60, kcal: 372, p: 13.5, c: 59, f: 7 },
      { name: 'Leche semidesnatada', g: 250, unit: 'ml', kcal: 46, p: 3.2, c: 4.7, f: 1.6 },
      { name: 'Plátano', g: 120, kcal: 89, p: 1.1, c: 23, f: 0.3 },
    ],
  },
  {
    meal: 'Media mañana',
    foods: [
      { name: 'Yogur natural desnatado', role: 'protein', g: 250, kcal: 40, p: 4, c: 5.6, f: 0.2 },
      { name: 'Nueces', g: 15, kcal: 654, p: 15, c: 14, f: 65 },
    ],
  },
  {
    meal: 'Comida',
    foods: [
      { name: 'Pechuga de pollo', role: 'protein', g: 150, kcal: 108, p: 22, c: 1, f: 2 },
      { name: 'Arroz (peso en crudo)', g: 80, kcal: 347, p: 6.5, c: 78, f: 0.8 },
      { name: 'Verdura variada', g: 200, kcal: 30, p: 2, c: 5, f: 0.3, fixed: true },
      { name: 'Aceite de oliva virgen extra', g: 10, unit: 'ml', kcal: 884, p: 0, c: 0, f: 100 },
    ],
  },
  {
    meal: 'Merienda',
    foods: [
      { name: 'Pan integral', g: 60, kcal: 247, p: 13, c: 41, f: 3.4 },
      { name: 'Pavo en lonchas', role: 'protein', g: 60, kcal: 105, p: 19, c: 2, f: 2 },
      { name: 'Fruta de temporada', g: 150, kcal: 50, p: 0.5, c: 12, f: 0.2, fixed: true },
    ],
  },
  {
    meal: 'Cena',
    foods: [
      { name: 'Salmón o pescado blanco', role: 'protein', g: 150, kcal: 208, p: 20, c: 0, f: 13 },
      { name: 'Patata', g: 200, kcal: 77, p: 2, c: 17, f: 0.1 },
      { name: 'Ensalada', g: 150, kcal: 20, p: 1.2, c: 3, f: 0.2, fixed: true },
      { name: 'Aceite de oliva virgen extra', g: 10, unit: 'ml', kcal: 884, p: 0, c: 0, f: 100 },
    ],
  },
]

/*
  Escala el menú a tus calorías y a tu proteína:
  - Los alimentos proteicos (role: 'protein') se ajustan para acercarse
    a la proteína objetivo.
  - El resto (carbohidratos y grasas) rellena las calorías que faltan.
  - Verdura, ensalada y fruta (fixed) no se tocan: se pueden comer siempre.
  Las cantidades se redondean a múltiplos de 5.
*/
export function scaleExampleDay(targetKcal, targetProtein = null) {
  const sum = (key, list, factor = 1) => list.reduce((acc, f) => acc + (f[key] * f.g * factor) / 100, 0)

  const all = EXAMPLE_DAY.flatMap((m) => m.foods)
  const fixed = all.filter((f) => f.fixed)
  const prot = all.filter((f) => !f.fixed && f.role === 'protein')
  const rest = all.filter((f) => !f.fixed && f.role !== 'protein')
  const clamp = (n) => Math.max(0.4, Math.min(2.5, n))

  let pf = 1
  let rf = 1
  for (let i = 0; i < 6; i++) {
    if (targetProtein) {
      pf = clamp((targetProtein - sum('p', fixed) - sum('p', rest, rf)) / sum('p', prot))
    }
    rf = clamp((targetKcal - sum('kcal', fixed) - sum('kcal', prot, pf)) / sum('kcal', rest))
  }

  const round5 = (n) => Math.max(5, Math.round(n / 5) * 5)
  const meals = EXAMPLE_DAY.map((m) => ({
    meal: m.meal,
    foods: m.foods.map((f) => ({
      ...f,
      g: f.fixed ? f.g : round5(f.g * (f.role === 'protein' ? pf : rf)),
    })),
  }))

  const foods = meals.flatMap((m) => m.foods)
  return {
    meals,
    totals: {
      kcal: Math.round(sum('kcal', foods)),
      p: Math.round(sum('p', foods)),
      c: Math.round(sum('c', foods)),
      f: Math.round(sum('f', foods)),
    },
  }
}

export const SAFETY_NOTE =
  'Este plan es general y orientativo. No sustituye a un profesional sanitario. Si tienes alguna enfermedad, lesión, estás embarazada, tomas medicación o has tenido problemas con la comida, consulta antes con tu médico o dietista-nutricionista.'