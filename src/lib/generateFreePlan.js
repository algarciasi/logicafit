import { savePdf } from './pdfSave'
import { FREE_PLANS, SAFETY_NOTE, scaleExampleDay } from './freePlanContent'

const NAVY = [30, 41, 59]
const GOLD = [219, 170, 30]
const GOLD_SOFT = [255, 245, 173]
const GRAY = [100, 116, 139]
const LIGHT = [241, 245, 249]
const LINE = [226, 232, 240]

async function loadImageAsDataUrl(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('logo')
  const blob = await response.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

const fmt = (n) => Number(n).toLocaleString('es-ES', { maximumFractionDigits: 0 })

/*
  PDF del plan gratuito: portada con tus números, rutina día a día,
  pautas de entrenamiento, menú de ejemplo escalado a tus calorías y
  aviso de seguridad. `macros` viene de calcMacros().
*/
export async function generateFreePlan({ planId, macros, nombre = '' }) {
  const plan = FREE_PLANS[planId]
  if (!plan) throw new Error('Plan desconocido')

  const { default: jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const M = 44
  let y = 0

  let logo = null
  try {
    logo = await loadImageAsDataUrl('/brand/logo.png')
  } catch {
    logo = null
  }

  const footer = () => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...GRAY)
    doc.text('logicafit.com · @logica.fit', M, H - 22)
    doc.text(`Plan ${plan.name.toLowerCase()} · página ${doc.getNumberOfPages()}`, W - M, H - 22, { align: 'right' })
  }

  const header = (subtitle) => {
    doc.setFillColor(...NAVY)
    doc.rect(0, 0, W, 92, 'F')
    doc.setFillColor(...GOLD)
    doc.rect(0, 92, W, 4, 'F')
    const x = logo ? M + 62 : M
    if (logo) doc.addImage(logo, 'PNG', M, 21, 50, 50)
    doc.setTextColor('#ffffff')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(19)
    doc.text('Lógica Fit', x, 46)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.text(subtitle, x, 68)
    y = 130
  }

  const newPage = (subtitle) => {
    footer()
    doc.addPage()
    header(subtitle)
  }

  const ensure = (needed, subtitle) => {
    if (y + needed > H - 50) newPage(subtitle)
  }

  const sectionTitle = (text) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(13)
    doc.setTextColor(...NAVY)
    doc.text(text, M, y)
    doc.setFillColor(...GOLD)
    doc.rect(M, y + 6, 28, 2.5, 'F')
    y += 26
  }

  const paragraph = (text, size = 9.5, color = GRAY) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(size)
    doc.setTextColor(...color)
    const lines = doc.splitTextToSize(text, W - M * 2)
    doc.text(lines, M, y)
    y += lines.length * (size + 3) + 6
  }

  const bullets = (items, subtitle) => {
    items.forEach((item) => {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9.5)
      const lines = doc.splitTextToSize(item, W - M * 2 - 16)
      ensure(lines.length * 12.5 + 6, subtitle)
      doc.setFillColor(...GOLD)
      doc.circle(M + 3, y - 3, 2.2, 'F')
      doc.setTextColor(...NAVY)
      doc.text(lines, M + 14, y)
      y += lines.length * 12.5 + 6
    })
  }

  /* ---------- Página 1: portada y tus números ---------- */
  const sub = `Plan gratuito · ${plan.name}`
  header(sub)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(22)
  doc.setTextColor(...NAVY)
  doc.text(nombre ? `${nombre}, este es tu plan de ${plan.name.toLowerCase()}` : `Tu plan de ${plan.name.toLowerCase()}`, M, y, {
    maxWidth: W - M * 2,
  })
  y += nombre ? 40 : 28
  paragraph(`${plan.tagline}. ${plan.weeks} semanas · ${plan.split}.`, 11, GRAY)
  y += 6

  // Tarjetas con los números
  const cards = [
    ['Calorías / día', `${fmt(macros.calories)}`, 'kcal'],
    ['Proteína', `${fmt(macros.protein)}`, 'g'],
    ['Carbohidratos', `${fmt(macros.carbs)}`, 'g'],
    ['Grasas', `${fmt(macros.fat)}`, 'g'],
  ]
  const gap = 10
  const cw = (W - M * 2 - gap * 3) / 4
  cards.forEach(([label, value, unit], i) => {
    const x = M + i * (cw + gap)
    doc.setFillColor(...(i === 0 ? NAVY : LIGHT))
    doc.roundedRect(x, y, cw, 70, 8, 8, 'F')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(...(i === 0 ? [203, 213, 225] : GRAY))
    doc.text(label.toUpperCase(), x + 12, y + 20)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(20)
    doc.setTextColor(...(i === 0 ? [255, 255, 255] : NAVY))
    doc.text(value, x + 12, y + 46)
    const valueWidth = doc.getTextWidth(value)
    doc.setFontSize(9)
    doc.setTextColor(...(i === 0 ? GOLD : GRAY))
    doc.text(unit, x + 12 + valueWidth + 4, y + 46)
  })
  y += 92

  paragraph(
    'Calculado con la fórmula de Mifflin-St Jeor a partir de tus datos y tu nivel de actividad. Es un punto de partida: a las 2-3 semanas, la báscula te dirá si hay que ajustar.',
    8.5
  )
  y += 6

  sectionTitle('Cómo organizar la semana')
  paragraph(plan.schedule, 9.5, NAVY)
  y += 4

  sectionTitle('Claves del entrenamiento')
  bullets(plan.trainingNotes, sub)

  /* ---------- Rutina (sigue en la misma página si cabe) ---------- */
  y += 12
  ensure(140, `${sub} · Rutina`)
  sectionTitle(`Rutina · ${plan.split}`)

  const colX = [M, M + 230, M + 275, M + 345]
  plan.workouts.forEach((w) => {
    ensure(40 + w.exercises.length * 22, `${sub} · Rutina`)
    // Cabecera del día
    doc.setFillColor(...NAVY)
    doc.roundedRect(M, y - 13, W - M * 2, 22, 6, 6, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10.5)
    doc.setTextColor('#ffffff')
    doc.text(w.title, M + 10, y + 2)
    doc.setFontSize(8)
    doc.setTextColor(...GOLD)
    doc.text('SERIES', colX[1], y + 2)
    doc.text('REPS', colX[2], y + 2)
    doc.text('NOTAS', colX[3], y + 2)
    y += 24

    w.exercises.forEach(([name, sets, reps, note], i) => {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      const noteLines = note ? doc.splitTextToSize(note, W - M - colX[3] - 6) : []
      const rowH = Math.max(20, 8 + noteLines.length * 10)
      if (i % 2 === 0) {
        doc.setFillColor(...LIGHT)
        doc.rect(M, y - 12, W - M * 2, rowH, 'F')
      }
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9.5)
      doc.setTextColor(...NAVY)
      doc.text(name, M + 10, y + 1, { maxWidth: colX[1] - M - 16 })
      doc.text(sets, colX[1] + 10, y + 1)
      doc.setFont('helvetica', 'normal')
      doc.text(reps, colX[2], y + 1)
      doc.setFontSize(8)
      doc.setTextColor(...GRAY)
      if (noteLines.length) doc.text(noteLines, colX[3], y + 1)
      y += rowH
    })
    y += 18
  })

  /* ---------- Nutrición ---------- */
  y += 6
  ensure(160, `${sub} · Nutrición`)
  sectionTitle('Tu alimentación')
  bullets(plan.nutritionNotes, `${sub} · Nutrición`)
  y += 6

  const { meals, totals } = scaleExampleDay(macros.calories, macros.protein)
  sectionTitle('Ejemplo de un día')
  paragraph(
    `Menú orientativo ajustado a tus ${fmt(macros.calories)} kcal (suma aprox. ${fmt(totals.kcal)} kcal · ${totals.p} g proteína · ${totals.c} g carbohidratos · ${totals.f} g grasas). Puedes cambiar alimentos por otros parecidos.`,
    8.5
  )

  meals.forEach((m) => {
    ensure(26 + m.foods.length * 16, `${sub} · Nutrición`)
    doc.setFillColor(...GOLD_SOFT)
    doc.roundedRect(M, y - 12, W - M * 2, 20, 5, 5, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(...NAVY)
    doc.text(m.meal, M + 10, y + 2)
    y += 22
    m.foods.forEach((f) => {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9.5)
      doc.setTextColor(...NAVY)
      doc.text(f.name, M + 10, y)
      doc.setFont('helvetica', 'bold')
      doc.text(`${f.g} ${f.unit || 'g'}`, W - M - 10, y, { align: 'right' })
      doc.setDrawColor(...LINE)
      doc.line(M + 10, y + 5, W - M - 10, y + 5)
      y += 15
    })
    y += 8
  })

  /* ---------- Cierre ---------- */
  ensure(150, `${sub} · Nutrición`)
  y += 6
  doc.setFillColor(...NAVY)
  doc.roundedRect(M, y, W - M * 2, 96, 10, 10, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor('#ffffff')
  doc.text('¿Quieres que lo adapte a ti?', M + 18, y + 30)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(203, 213, 225)
  const cta = doc.splitTextToSize(
    'Este plan es igual para todo el que lo descarga. Con el seguimiento 1:1 ajusto rutina y dieta a tus horarios, tu material y tus resultados cada semana.',
    W - M * 2 - 36
  )
  doc.text(cta, M + 18, y + 48)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...GOLD)
  doc.text('logicafit.com/planes', M + 18, y + 82)
  y += 116

  doc.setFont('helvetica', 'italic')
  doc.setFontSize(8)
  doc.setTextColor(...GRAY)
  doc.text(doc.splitTextToSize(SAFETY_NOTE, W - M * 2), M, y)
  footer()

  await savePdf(doc, `LogicaFit-plan-${plan.id}.pdf`)
}
