import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import RunningForm, { getDistance, getSeconds } from '../components/running/RunningForm'
import RunningResults from '../components/running/RunningResults'
import CalcHero from '../components/CalcHero'
import Reveal from '../components/ui/Reveal'
import { EASE_OUT, useInView, usePrefersReducedMotion } from '../hooks/useMotion'
import { calcPredictions } from '../lib/running'
import { generateRunningGuide } from '../lib/generateRunningGuide'

const DEFAULT_DATA = {
  distancePreset: 5,
  customKm: 5,
  hours: 0,
  minutes: 28,
  seconds: 0,
}

/* Las 6 semanas de la guía como barras que crecen hasta el 5K */
const WEEKS = [30, 42, 55, 68, 82, 100]

function WeeksPreview() {
  const [ref, inView] = useInView({ threshold: 0.5 })
  const reduced = usePrefersReducedMotion()
  const visible = inView || reduced

  return (
    <div ref={ref} aria-hidden="true" className="w-full sm:w-52">
      <div className="flex h-28 items-end gap-2">
        {WEEKS.map((height, i) => {
          const last = i === WEEKS.length - 1
          return (
            <div key={i} className="flex flex-1 flex-col items-center justify-end gap-2 self-stretch">
              {last && (
                <span
                  className="text-[10px] font-extrabold text-orange"
                  style={{
                    opacity: visible ? 1 : 0,
                    transition: reduced ? 'none' : `opacity 500ms ease ${900}ms`,
                  }}
                >
                  5K
                </span>
              )}
              <span
                className={`w-full rounded-t-md ${last ? 'bg-orange' : 'bg-white/15'}`}
                style={{
                  height: visible ? `${height}%` : '4%',
                  transition: reduced ? 'none' : `height 900ms ${EASE_OUT} ${i * 110}ms`,
                }}
              />
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex gap-2">
        {WEEKS.map((_, i) => (
          <span key={i} className="flex-1 text-center text-[10px] font-bold text-slate-500">
            S{i + 1}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function CalculadoraRunning() {
  const [formData, setFormData] = useState(DEFAULT_DATA)
  const [result, setResult] = useState(null)
  const [downloading, setDownloading] = useState(false)
  const resultsRef = useRef(null)
  const reduced = usePrefersReducedMotion()

  // Al calcular, baja suavemente hasta los resultados
  useEffect(() => {
    if (!result || !resultsRef.current) return
    resultsRef.current.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }, [result, reduced])

  // FUNCIÓN ESCUDO: Intercepta y valida los límites antes de actualizar el estado
  const handleFormChange = (newData) => {
    // Permitimos que el campo esté vacío temporalmente mientras el usuario borra para escribir
    const h = newData.hours === '' ? 0 : Number(newData.hours)
    const m = newData.minutes === '' ? 0 : Number(newData.minutes)
    const s = newData.seconds === '' ? 0 : Number(newData.seconds)

    // LÍMITES ESTRICTOS (Horas: 100, Minutos: 59, Segundos: 59)
    if (h < 0 || h > 100) return
    if (m < 0 || m > 59) return
    if (s < 0 || s > 59) return

    setFormData(newData)
  }

  const handleSubmit = () => {
    const { km, label } = getDistance(formData)
    const seconds = getSeconds(formData)

    if (!km || !seconds) return

    const { pace, predictions } = calcPredictions(km, seconds)
    // Antes la etiqueta salía como "21.0975 km"; ahora "Media maratón"
    setResult({ pace, predictions, knownLabel: label, knownKm: km, id: Date.now() })
  }

  const handleDownloadGuide = async () => {
    setDownloading(true)
    try {
      await generateRunningGuide()
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface-soft">
      {/* 0. HERO */}
      <CalcHero
        image="/brand/alberto-running.jpg"
        imageAlt="Alberto García corriendo, entrenador personal Lógica Fit"
        objectPosition="object-[center_35%]"
        eyebrow="Calculadora gratuita"
        title="Calcula tu ritmo de carrera"
        description="Piensa una marca y la calculadora te predice tu ritmo para otras distancias."
      >
        <Link
          to="/calculadora"
          className="group mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-orange"
        >
          ¿Buscas macros y dieta? Prueba la calculadora de macros
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </Link>
      </CalcHero>

      {/* 1. FORMULARIO */}
      <div className="pt-12 pb-16 sm:pt-16">
        <Reveal className="mx-auto max-w-2xl px-6">
          <RunningForm
            data={formData}
            onChange={handleFormChange} /* Usamos nuestra función escudo aquí */
            onSubmit={handleSubmit}
          />
        </Reveal>

        {result && (
          // key: la animación se repite en cada cálculo
          <div
            key={result.id}
            ref={resultsRef}
            className="mx-auto mt-6 max-w-2xl scroll-mt-24 animate-fade-in-up px-6"
          >
            <RunningResults
              pace={result.pace}
              predictions={result.predictions}
              knownLabel={result.knownLabel}
              knownKm={result.knownKm}
            />
          </div>
        )}

        {/* REGALO / DESCARGA */}
        <Reveal className="mx-auto mt-10 max-w-2xl px-6">
          <div className="relative overflow-hidden rounded-[2rem] bg-navy p-8 sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange/15 blur-3xl"
            />

            <div className="relative grid gap-8 sm:grid-cols-[1fr_auto] sm:items-end">
              <div>
                <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-orange">
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                    <path d="M3 8h14v3H3zM4.5 11h11v6h-11zM10 8v9M10 8S8.5 3.5 6.5 4.5 8 8 10 8zm0 0s1.5-4.5 3.5-3.5S12 8 10 8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                  </svg>
                  Regalo
                </p>
                <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white">
                  Guía gratuita: tus primeros 5K
                </h3>
                <p className="mt-3 max-w-md text-sm leading-6 text-slate-300">
                  Un plan de 6 semanas para pasar de cero a correr 5K seguidos, con
                  consejos clave para no lesionarte por el camino.
                </p>
                <button
                  type="button"
                  onClick={handleDownloadGuide}
                  disabled={downloading}
                  className="group mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-orange px-7 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-orange-dark disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {downloading ? (
                    'Generando…'
                  ) : (
                    <>
                      Descargar guía gratis
                      <svg className="h-4 w-4 transition-transform group-hover:translate-y-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </>
                  )}
                </button>
              </div>

              <WeeksPreview />
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  )
}
