import { useEffect, useState } from 'react'
import { listProgressHistory, MEASUREMENT_FIELDS } from '../../../lib/notes'
import { listExerciseProgressForCharts } from '../../../lib/progresoEjercicios'
import ProgressForm from '../ProgressForm'
import MeasurementsChart from '../MeasurementsChart'
import PhotoGallery from '../PhotoGallery'
import StravaConnect from '../StravaConnect'
import EmptyState from '../EmptyState'
import Reveal from '../../ui/Reveal'

// Qué dirección del peso corporal es "buena" según el objetivo del cliente
// (verde/rojo en los badges). En recomposición o running se queda neutro.
const WEIGHT_BETTER = { perdida_peso: 'down', ganancia_muscular: 'up' }

const IconWeight = <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" /></svg>
const IconTape = <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" /></svg>
const IconDumbbell = <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>

// Contornos: las columnas reales de `notes` (antes se pedían "brazo" y
// "pierna", que no existen, y esas líneas salían siempre vacías)
const BODY_METRICS = MEASUREMENT_FIELDS
  .filter((f) => f.key !== 'peso')
  .map((f) => ({ id: f.key, label: f.label }))

/* Resumen rápido de peso: último registro y cambio desde el primero */
function WeightSummary({ entries }) {
  const weights = entries
    .map((e) => ({ peso: Number.parseFloat(e.peso), date: e.created_at }))
    .filter((e) => Number.isFinite(e.peso) && e.peso > 0)

  if (weights.length === 0) return null

  const first = weights[0]
  const last = weights[weights.length - 1]
  const diff = last.peso - first.peso
  const sign = diff > 0 ? '+' : ''

  return (
    <div className="grid grid-cols-3 divide-x divide-white/10 overflow-hidden rounded-[1.5rem] bg-navy text-center">
      <div className="px-3 py-4">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Actual</p>
        <p className="mt-1 font-display text-xl font-extrabold text-white">{last.peso.toLocaleString('es-ES')} kg</p>
      </div>
      <div className="px-3 py-4">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Cambio</p>
        <p className={`mt-1 font-display text-xl font-extrabold ${diff === 0 ? 'text-white' : 'text-orange'}`}>
          {sign}
          {diff.toLocaleString('es-ES', { maximumFractionDigits: 1 })} kg
        </p>
      </div>
      <div className="px-3 py-4">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Registros</p>
        <p className="mt-1 font-display text-xl font-extrabold text-white">{weights.length}</p>
      </div>
    </div>
  )
}

export default function ProgresoTab({ client }) {
  const [progressEntries, setProgressEntries] = useState([])
  const [exerciseEntries, setExerciseEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = async () => {
    if (!client?.id) {
      setLoading(false)
      return
    }
    setLoading(true)

    // "Rendimiento" sale ahora de los pesos que el cliente apunta en su
    // cuaderno (progreso_ejercicios). Antes leía historial_rutinas, que solo
    // guarda textos, y la gráfica no podía tener nunca datos.
    const [progressRes, exerciseRes] = await Promise.all([
      listProgressHistory(client.id),
      listExerciseProgressForCharts(client.id),
    ])

    setProgressEntries(progressRes.entries || [])
    setExerciseEntries(exerciseRes.entries || [])
    setError(progressRes.error || exerciseRes.error || null)
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client?.id])

  if (!client) {
    return <EmptyState icon="🔍" title="Ficha no encontrada" body="Escríbeme para revisarlo." />
  }

  if (loading) {
    return (
      <div className="flex animate-pulse flex-col gap-6 p-2" role="status">
        <span className="sr-only">Cargando tu progreso…</span>
        <div className="h-16 w-full rounded-2xl border border-orange/20 bg-orange/10"></div>
        <div className="h-20 w-full rounded-[1.5rem] bg-slate-200/70"></div>
        <div className="h-64 w-full rounded-[2rem] border border-slate-100 bg-white shadow-sm"></div>
        <div className="h-64 w-full rounded-[2rem] border border-slate-100 bg-white shadow-sm"></div>
      </div>
    )
  }

  const exerciseOptions = Array.from(
    new Set(exerciseEntries.flatMap((entry) => Object.keys(entry).filter((k) => k !== 'fecha' && k !== 'created_at')))
  )
    .sort((a, b) => a.localeCompare(b, 'es'))
    .map((ex) => ({ id: ex, label: ex }))

  const hasAnyData = progressEntries.length > 0 || exerciseEntries.length > 0

  return (
    <div className="flex flex-col gap-6 pb-24 animate-fade-in">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-orange">Tu evolución</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-navy">Progreso</h2>
        <p className="mt-2 text-sm font-medium leading-relaxed text-slate-500">
          Registra tus medidas, analiza tu gráfica de peso, revisa tu cambio físico y vincula tus carreras.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-4 shadow-sm">
          <p className="text-sm font-bold text-red-600">Error al cargar datos</p>
          <p className="mt-1 text-xs text-red-500">{error.message}</p>
        </div>
      )}

      {/* Antes este bloque tenía active:scale-95 y el formulario entero
          "encogía" al tocar cualquier campo */}
      <div className="relative z-10">
        <ProgressForm clientId={client.id} onSaved={load} />
      </div>

      {!hasAnyData ? (
        <div className="mt-2">
          <EmptyState
            icon="📈"
            title="Aún no hay datos"
            body="Usa el botón superior para registrar medidas, o anota pesos en tus entrenos para generar gráficas."
          />
        </div>
      ) : (
        <div className="flex flex-col gap-0">
          <Reveal className="mb-6">
            <WeightSummary entries={progressEntries} />
          </Reveal>

          <Reveal>
            <MeasurementsChart
              title="Peso corporal"
              subtitle="Tendencia histórica"
              dataEntries={progressEntries}
              metrics={[{ id: 'peso', label: 'Peso' }]}
              unit="kg"
              better={WEIGHT_BETTER[client.objetivo_entrenamiento] || null}
              color="#DBAA1E"
              icon={IconWeight}
            />
          </Reveal>

          <Reveal>
            <MeasurementsChart
              title="Medidas corporales"
              subtitle="Evolución de contornos"
              dataEntries={progressEntries}
              metrics={BODY_METRICS}
              unit="cm"
              better={(metric) => (metric === 'cintura' ? 'down' : null)}
              color="#DBAA1E"
              icon={IconTape}
            />
          </Reveal>

          {exerciseOptions.length > 0 ? (
            <Reveal>
              <MeasurementsChart
                title="Rendimiento"
                subtitle="Peso máximo por ejercicio"
                dataEntries={exerciseEntries}
                metrics={exerciseOptions}
                unit="kg"
                better="up"
                color="#DBAA1E"
                icon={IconDumbbell}
              />
            </Reveal>
          ) : (
            <div className="mb-6 rounded-[2rem] border border-dashed border-slate-200 bg-white p-6 text-center">
              <p className="font-display text-base font-extrabold text-navy">Rendimiento</p>
              <p className="mt-1 text-xs font-medium text-slate-400">
                Apunta tus pesos en el cuaderno de cada ejercicio (pestaña Entreno) y aquí verás cómo progresas.
              </p>
            </div>
          )}

          <Reveal className="mb-6 overflow-hidden rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl font-extrabold text-navy">Cambio físico</h3>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-widest text-slate-400">Comparativa visual</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy/5 text-navy">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            <PhotoGallery entries={progressEntries} />
          </Reveal>
        </div>
      )}

      <Reveal className="overflow-hidden rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100 transition-all hover:shadow-md">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FC4C02]/10 text-[#FC4C02]">
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169"/></svg>
          </div>
          <div>
            <h3 className="font-display text-xl font-extrabold text-navy">Actividad Strava</h3>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-widest text-slate-400">Sincronización GPS</p>
          </div>
        </div>
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
          <StravaConnect client={client} />
        </div>
      </Reveal>
    </div>
  )
}
