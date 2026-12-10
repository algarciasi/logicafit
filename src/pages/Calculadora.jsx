import { useEffect, useRef, useState } from 'react'
import MealSection from '../components/calculator/MealSection'
import DailyTotals from '../components/calculator/DailyTotals'
import CalcHero from '../components/CalcHero'
import CountUp from '../components/ui/CountUp'
import Reveal from '../components/ui/Reveal'
import { EASE_OUT, usePrefersReducedMotion } from '../hooks/useMotion'
import { mealTarget, MEALS } from '../lib/macros'
import { generateMacroPdf } from '../lib/generatePdf'

const emptyMealItems = () =>
  MEALS.reduce((acc, meal) => {
    acc[meal.id] = []
    return acc
  }, {})

// 1. DICCIONARIO DE LÍMITES
const LIMITS = {
  age: 100,
  height: 230,
  weight: 200
}

const formatKcal = (n) => n.toLocaleString('en-US')

const INPUT =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-bold text-navy outline-none transition-all focus:border-orange focus:ring-4 focus:ring-orange/10 placeholder:font-normal placeholder:text-slate-400'

/* ---------- Piezas del formulario ---------- */

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold text-navy">{label}</label>
      {children}
      <p className="mt-2 text-[11px] font-medium leading-snug text-text-secondary">{hint}</p>
    </div>
  )
}

function SelectInput({ name, value, onChange, children }) {
  return (
    <div className="relative">
      <select name={name} value={value} onChange={onChange} className={`${INPUT} appearance-none`}>
        {children}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-navy">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  )
}

function UnitInput({ unit, ...props }) {
  return (
    <div className="relative">
      <input {...props} className={INPUT} />
      {unit && (
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-sm font-bold text-text-secondary">
          {unit}
        </div>
      )}
    </div>
  )
}

/* ---------- Resultados ---------- */

const MACRO_STYLES = {
  p: { label: 'Proteínas', text: 'text-orange', bg: 'bg-orange' },
  f: { label: 'Grasas', text: 'text-sky-300', bg: 'bg-sky-300' },
  c: { label: 'Carbohidratos', text: 'text-slate-300', bg: 'bg-slate-300' },
}

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/* Donut animado con el reparto de macros (% de las kcal) */
function MacroDonut({ target }) {
  const [drawn, setDrawn] = useState(false)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setDrawn(true))
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [])

  const segments = [
    { key: 'p', pct: target.pPct },
    { key: 'f', pct: target.fPct },
    { key: 'c', pct: target.cPct },
  ]

  let start = 0

  return (
    <div className="flex items-center gap-6">
      <div className="relative h-36 w-36 shrink-0 sm:h-40 sm:w-40">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r={RADIUS} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="12" />
          {segments.map((s, i) => {
            const length = Math.max(0, (s.pct / 100) * CIRCUMFERENCE - 2)
            const offset = -start
            start += (s.pct / 100) * CIRCUMFERENCE
            return (
              <circle
                key={s.key}
                cx="60"
                cy="60"
                r={RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className={MACRO_STYLES[s.key].text}
                strokeDasharray={`${drawn ? length : 0} ${CIRCUMFERENCE}`}
                strokeDashoffset={offset}
                style={{
                  transition: reduced ? 'none' : `stroke-dasharray 1000ms ${EASE_OUT} ${i * 220}ms`,
                }}
              />
            )
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Reparto</span>
          <span className="font-display text-lg font-extrabold text-white">kcal</span>
        </div>
      </div>

      <ul className="space-y-2.5">
        {segments.map((s) => (
          <li key={s.key} className="flex items-center gap-2.5 text-sm font-bold text-white">
            <span className={`h-2.5 w-2.5 rounded-full ${MACRO_STYLES[s.key].bg}`} />
            <span className="w-28 text-slate-300">{MACRO_STYLES[s.key].label}</span>
            <span className="tabular-nums">{s.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* Tarjeta de macro con barra de porcentaje */
function MacroCard({ macroKey, grams, weight, pct, delay }) {
  const [filled, setFilled] = useState(false)
  const reduced = usePrefersReducedMotion()
  const style = MACRO_STYLES[macroKey]

  useEffect(() => {
    const id = requestAnimationFrame(() => setFilled(true))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <div className="rounded-xl border border-slate-600/30 bg-slate-700/40 p-5">
      <p className="mb-2 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">{style.label}</p>
      <p className="font-display text-3xl font-extrabold text-white">
        <CountUp to={grams} suffix=" g" duration={1100} delay={delay} />
      </p>
      <p className="mt-1 text-[11px] font-bold text-slate-400">
        {(grams / weight).toFixed(1)} g/kg - {pct}%
      </p>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${style.bg}`}
          style={{
            width: filled ? `${Math.min(100, pct)}%` : '0%',
            transition: reduced ? 'none' : `width 1100ms ${EASE_OUT} ${delay}ms`,
          }}
        />
      </div>
    </div>
  )
}

export default function Calculadora() {
  const [formData, setFormData] = useState({
    sex: 'masculino',
    age: '',
    weight: '',
    height: '',
    activity: '1.55', // Moderado por defecto
    goal: 'mantenimiento',
    experience: '1.8' // Intermedio por defecto
  })

  const [target, setTarget] = useState(null)
  const [mealItems, setMealItems] = useState(emptyMealItems())
  const [generating, setGenerating] = useState(false)
  const [formError, setFormError] = useState(null)
  const resultsRef = useRef(null)
  const reduced = usePrefersReducedMotion()

  // Al calcular, baja suavemente hasta los resultados
  useEffect(() => {
    if (!target || !resultsRef.current) return
    resultsRef.current.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }, [target, reduced])

  // 2. INTERCEPTOR ESTRICTO DE TEXTO
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  // 3. INTERCEPTOR ESTRICTO NUMÉRICO (Evita que el usuario meta locuras)
  const handleNumberChange = (e) => {
    const { name, value } = e.target

    if (value === '') {
      setFormData(prev => ({ ...prev, [name]: '' }))
      return
    }

    const num = Number(value)
    const limit = LIMITS[name] || 999

    if (num < 0 || num > limit) return // Bloquea el teclado

    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const calculateMacros = (e) => {
    e.preventDefault()

    const weight = parseFloat(formData.weight.toString().replace(',', '.')) || 0
    const height = parseFloat(formData.height.toString().replace(',', '.')) || 0
    const age = parseFloat(formData.age.toString().replace(',', '.')) || 0

    if (weight <= 0 || height <= 0 || age <= 0) {
      setFormError('Rellena tu edad, altura y peso correctamente para calcular.')
      return
    }

    setFormError(null)

    let bmr = (10 * weight) + (6.25 * height) - (5 * age)
    bmr += formData.sex === 'masculino' ? 5 : -161

    const activityMultiplier = parseFloat(formData.activity)
    const tdee = bmr * activityMultiplier

    let targetKcal = tdee
    let diff = 0

    if (formData.goal === 'definicion') {
      diff = -tdee * 0.2
      targetKcal += diff
    } else if (formData.goal === 'volumen') {
      diff = tdee * 0.1
      targetKcal += diff
    }

    const proteinMultiplier = parseFloat(formData.experience)
    const pGrams = weight * proteinMultiplier
    const fGrams = weight * 0.8
    const cGrams = Math.max(0, (targetKcal - (pGrams * 4) - (fGrams * 9)) / 4)

    setTarget({
      kcal: Math.round(targetKcal),
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      diff: Math.round(diff),
      p: Math.round(pGrams),
      f: Math.round(fGrams),
      c: Math.round(cGrams),
      pPct: Math.round(((pGrams * 4) / targetKcal) * 100) || 0,
      fPct: Math.round(((fGrams * 9) / targetKcal) * 100) || 0,
      cPct: Math.round(((cGrams * 4) / targetKcal) * 100) || 0,
      weight: weight,
      activity: activityMultiplier
    })

    setMealItems(emptyMealItems())
  }

  const addFood = (mealId, food) => {
    setMealItems((prev) => ({
      ...prev,
      [mealId]: [...prev[mealId], { ...food, grams: 100, key: `${food.id}-${Date.now()}` }],
    }))
  }

  const updateGrams = (mealId, key, grams) => {
    const g = Math.max(0, Number(grams) || 0)
    setMealItems((prev) => ({
      ...prev,
      [mealId]: prev[mealId].map((it) => (it.key === key ? { ...it, grams: g } : it)),
    }))
  }

  const removeItem = (mealId, key) => {
    setMealItems((prev) => ({
      ...prev,
      [mealId]: prev[mealId].filter((it) => it.key !== key),
    }))
  }

  const totalItemsAdded = Object.values(mealItems).reduce((sum, arr) => sum + arr.length, 0)

  const handleDownload = async () => {
    setGenerating(true)
    try {
      await generateMacroPdf({ formData, target, mealItems })
    } finally {
      setGenerating(false)
    }
  }

  // Clave que cambia en cada cálculo: reinicia las animaciones de resultados
  const resultKey = target ? `${target.kcal}-${target.p}-${target.f}-${target.c}` : 'none'

  return (
    <div className="min-h-screen bg-surface-soft">
      <CalcHero
        image="/brand/macros-calc.jpg"
        imageAlt="Calculadora de macros Lógica Fit"
        objectPosition="object-[center_30%]"
        eyebrow="Calculadora gratuita"
        title="Calcula tus macros diarios"
        description="Rellena todos los campos para calcular tus calorías y macros al instante. Basado en la fórmula Mifflin-St Jeor."
      />

      <div className="px-6 pt-12 pb-16 sm:pt-16 lg:px-8">
        <Reveal className="mx-auto max-w-[1000px] overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-slate-200/50">
          <div className="h-1.5 w-full bg-gradient-to-r from-orange to-navy" />

          <div className="p-8 sm:p-12 lg:p-14">
            <div className="mb-4 flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-orange" />
              </span>
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-orange">
                Gratis - Basado en evidencia
              </span>
            </div>

            <h2 className="font-display text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Tus datos
            </h2>

            <p className="mt-3 max-w-2xl text-sm font-medium leading-relaxed text-text-secondary">
              Rellena todos los campos para calcular tus calorías y macros al instante.
            </p>

            <form onSubmit={calculateMacros} noValidate>
              <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-8 md:grid-cols-3">
                <Field label="Sexo" hint="Se usa en la ecuación Mifflin-St Jeor.">
                  <SelectInput name="sex" value={formData.sex} onChange={handleInputChange}>
                    <option value="masculino">Masculino</option>
                    <option value="femenino">Femenino</option>
                  </SelectInput>
                </Field>

                <Field label="Edad (años)" hint="Los adultos de 65+ tienen un mínimo de 1,6 g/kg de proteínas (PROT-AGE).">
                  <UnitInput
                    type="number"
                    inputMode="numeric"
                    min="0"
                    max={LIMITS.age}
                    name="age"
                    placeholder="Ej: 30"
                    value={formData.age}
                    onChange={handleNumberChange}
                  />
                </Field>

                <Field label="Altura" hint="Determina el BMR con Mifflin-St Jeor.">
                  <UnitInput
                    unit="cm"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    max={LIMITS.height}
                    name="height"
                    placeholder="Ej: 175"
                    value={formData.height}
                    onChange={handleNumberChange}
                  />
                </Field>

                <Field label="Peso corporal" hint="Usa una medición reciente.">
                  <UnitInput
                    unit="kg"
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    max={LIMITS.weight}
                    name="weight"
                    placeholder="Ej: 75"
                    value={formData.weight}
                    onChange={handleNumberChange}
                  />
                </Field>

                <Field label="Nivel de actividad" hint="Multiplicador sobre el BMR.">
                  <SelectInput name="activity" value={formData.activity} onChange={handleInputChange}>
                    <option value="1.2">Sedentario (Oficina)</option>
                    <option value="1.375">Ligero (1-2 sesiones)</option>
                    <option value="1.55">Moderado (3-5 sesiones)</option>
                    <option value="1.725">Activo (6-7 sesiones)</option>
                  </SelectInput>
                </Field>

                <Field label="Objetivo" hint="Definición aplica déficit. Volumen añade superávit.">
                  <SelectInput name="goal" value={formData.goal} onChange={handleInputChange}>
                    <option value="definicion">Definición</option>
                    <option value="mantenimiento">Mantenimiento</option>
                    <option value="volumen">Volumen</option>
                  </SelectInput>
                </Field>

                <Field label="Experiencia de entrenamiento" hint="Escala el objetivo de proteínas dentro del rango de la literatura.">
                  <SelectInput name="experience" value={formData.experience} onChange={handleInputChange}>
                    <option value="1.6">Principiante (0-1 años)</option>
                    <option value="1.8">Intermedio (1-3 años)</option>
                    <option value="2.0">Avanzado (+3 años)</option>
                  </SelectInput>
                </Field>
              </div>

              <div className="mt-10 flex flex-col items-stretch gap-4 border-t border-slate-100 pt-8 sm:flex-row sm:items-center sm:justify-end">
                {formError && (
                  <p role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-semibold text-red-600 sm:mr-auto">
                    {formError}
                  </p>
                )}
                <button
                  type="submit"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy px-10 py-4 text-sm font-bold text-white shadow-lg shadow-navy/20 transition-all hover:-translate-y-1 hover:bg-orange hover:shadow-orange/20 sm:w-auto"
                >
                  Calcular mis macros
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </button>
              </div>
            </form>
          </div>

          {target && (
            <div key={resultKey} ref={resultsRef} className="scroll-mt-24 animate-fade-in bg-[#1e293b] p-8 sm:p-12 lg:p-14">
              <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
                <div>
                  <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-slate-300">
                    Tu objetivo calórico diario
                  </p>

                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-6xl font-extrabold tracking-tight text-white lg:text-[5rem]">
                      <CountUp to={target.kcal} format={formatKcal} duration={1400} />
                    </span>
                    <span className="text-xl font-bold text-slate-400">kcal / día</span>
                  </div>

                  <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-slate-700/50 bg-slate-800/80 px-4 py-2 text-sm font-bold text-white shadow-inner">
                    <span className="h-2 w-2 rounded-full bg-orange" />
                    Mantenimiento: {formatKcal(target.tdee)} kcal - BMR: {formatKcal(target.bmr)} kcal
                  </div>
                </div>

                <MacroDonut target={target} />
              </div>

              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <MacroCard macroKey="p" grams={target.p} weight={target.weight} pct={target.pPct} delay={0} />
                <MacroCard macroKey="f" grams={target.f} weight={target.weight} pct={target.fPct} delay={150} />
                <MacroCard macroKey="c" grams={target.c} weight={target.weight} pct={target.cPct} delay={300} />
              </div>

              <div className="mt-10 grid grid-cols-1 gap-8 border-t border-slate-700/60 pt-8 sm:grid-cols-3">
                <div>
                  <p className="mb-1 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Por comida x 4</p>
                  <p className="text-base font-extrabold text-white">
                    P {Math.round(target.p / 4)}g, G {Math.round(target.f / 4)}g, C {Math.round(target.c / 4)}g
                  </p>
                </div>
                <div>
                  <p className="mb-1 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Multiplicador de actividad</p>
                  <p className="text-base font-extrabold text-white">× {target.activity}</p>
                </div>
                <div>
                  <p className="mb-1 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Objetivo VS Mantenimiento</p>
                  <p className="text-base font-extrabold text-white">
                    {target.diff > 0 ? '+' : ''}{target.diff} kcal
                  </p>
                </div>
              </div>

              <div className="mt-10 rounded-r-xl border-l-4 border-orange bg-slate-800/60 p-5">
                <p className="text-xs font-medium leading-relaxed text-slate-400">
                  Calorías de mantenimiento. Calorías de Mifflin-St Jeor (Mifflin et al. 1990). Intermedia: 1,8 g/kg, rango medio del plateau Morton 2018 (1,62 g/kg) y el rango activo adulto de la ISSN. Grasas en 0,8 g/kg para la salud hormonal (Helms et al. 2014); el mínimo de la ISSN es 0,6 g/kg (Aragon et al. 2017). Los carbohidratos completan las calorías restantes.
                </p>
              </div>
            </div>
          )}
        </Reveal>

        {target && (
          <div className="mx-auto mt-24 max-w-4xl">
            <Reveal className="mb-12 text-center">
              <span className="mb-4 inline-block rounded-full bg-navy px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-white shadow-md">
                Paso 2
              </span>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
                Diseña tu menú gratis
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base font-medium text-text-secondary">
                Busca alimentos en nuestra base de datos y añádelos a cada comida para cuadrar los macros que acabas de calcular.
              </p>
            </Reveal>

            <div className="space-y-6">
              {MEALS.map((meal, i) => (
                <Reveal
                  key={meal.id}
                  delay={Math.min(i, 3) * 80}
                  className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100 transition-shadow hover:shadow-md sm:p-8"
                >
                  <MealSection
                    meal={meal}
                    target={mealTarget(target, meal.pct)}
                    items={mealItems[meal.id]}
                    onAdd={addFood}
                    onUpdateGrams={updateGrams}
                    onRemove={removeItem}
                  />
                </Reveal>
              ))}
            </div>

            <Reveal className="mt-8 rounded-[2rem] bg-navy p-6 shadow-xl sm:p-8">
              <DailyTotals target={target} mealItems={mealItems} />
            </Reveal>

            <div className="sticky bottom-6 z-40 mt-12 flex flex-col items-center">
              <button
                type="button"
                onClick={handleDownload}
                disabled={totalItemsAdded === 0 || generating}
                className="group inline-flex items-center gap-3 rounded-full bg-orange px-10 py-5 text-base font-bold text-white shadow-2xl shadow-orange/30 transition-all hover:scale-105 hover:bg-orange-dark disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 disabled:hover:bg-orange"
              >
                {generating ? (
                  <>
                    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
                      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                    </svg>
                    Generando tu PDF...
                  </>
                ) : (
                  <>
                    <svg className="h-5 w-5 transition-transform group-hover:-translate-y-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Descargar mi dieta gratis
                  </>
                )}
              </button>

              {totalItemsAdded === 0 && (
                <p className="mt-4 rounded-full bg-white/90 px-5 py-2.5 text-center text-xs font-bold text-navy shadow-sm ring-1 ring-slate-200 backdrop-blur">
                  Añade al menos un alimento para poder generar tu PDF.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
