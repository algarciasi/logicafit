import { useEffect, useMemo, useState } from 'react'
import { listExerciseProgressForCharts, listRecentExerciseLogs } from '../../lib/progresoEjercicios'
import MeasurementsChart from '../dashboard/MeasurementsChart'

const IconDumbbell = (
  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
  </svg>
)

const fmtDay = (day) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })

const fmtKg = (n) => Number(n).toLocaleString('es-ES', { maximumFractionDigits: 2 })

const SESSIONS_STEP = 5

/*
  Lo que el cliente apunta en el cuaderno de cada ejercicio:
  gráfica de peso máximo por ejercicio + últimas sesiones serie a serie.
*/
export default function ExerciseLogPanel({ clientId }) {
  const [chartEntries, setChartEntries] = useState([])
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [visibleSessions, setVisibleSessions] = useState(SESSIONS_STEP)

  useEffect(() => {
    if (!clientId) return
    let cancelled = false
    setLoading(true)
    Promise.all([listExerciseProgressForCharts(clientId), listRecentExerciseLogs(clientId)]).then(
      ([charts, recent]) => {
        if (cancelled) return
        setChartEntries(charts.entries || [])
        setSessions(recent.sessions || [])
        setError(charts.error || recent.error || null)
        setLoading(false)
      }
    )
    return () => {
      cancelled = true
    }
  }, [clientId])

  const metrics = useMemo(() => {
    const names = new Set()
    chartEntries.forEach((e) =>
      Object.keys(e).forEach((k) => {
        if (k !== 'fecha' && k !== 'created_at') names.add(k)
      })
    )
    return [...names].sort((a, b) => a.localeCompare(b, 'es')).map((n) => ({ id: n, label: n }))
  }, [chartEntries])

  if (loading) {
    return (
      <div className="space-y-3" aria-hidden="true">
        <div className="h-64 animate-pulse rounded-[2rem] bg-slate-100" />
        <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
        <p className="text-sm font-bold text-red-700">No se pudieron leer los pesos del cliente</p>
        <p className="mt-1 text-xs text-red-600">{error.message}</p>
        <p className="mt-2 text-xs text-red-500">
          Si habla de «row-level security», falta el permiso de lectura para el admin en la tabla
          progreso_ejercicios.
        </p>
      </div>
    )
  }

  if (sessions.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-8 text-center">
        <p className="font-display text-base font-extrabold text-navy">Rendimiento</p>
        <p className="mx-auto mt-1 max-w-sm text-xs font-medium text-slate-400">
          Este cliente todavía no ha registrado pesos en el cuaderno de sus ejercicios.
        </p>
      </div>
    )
  }

  const lastDay = sessions[0].day
  const daysSince = Math.floor((Date.now() - new Date(`${lastDay}T12:00:00`).getTime()) / 86400000)

  return (
    <div className="space-y-4">
      {metrics.length > 0 && (
        <MeasurementsChart
          title="Rendimiento"
          subtitle="Peso máximo por ejercicio"
          dataEntries={chartEntries}
          metrics={metrics}
          unit="kg"
          color="#DBAA1E"
          icon={IconDumbbell}
          better="up"
        />
      )}

      <div className="rounded-[2rem] bg-white p-5 shadow-sm ring-1 ring-slate-100 sm:p-6">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-extrabold text-navy">Cuaderno del cliente</h3>
            <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Últimas sesiones registradas
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
              daysSince <= 7 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
            }`}
          >
            {daysSince === 0 ? 'Entrenó hoy' : daysSince === 1 ? 'Ayer' : `Hace ${daysSince} días`}
          </span>
        </div>

        <ol className="space-y-3">
          {sessions.slice(0, visibleSessions).map((s) => (
            <li key={s.day} className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-orange">{fmtDay(s.day)}</p>
              <ul className="mt-2 divide-y divide-slate-200/70">
                {s.exercises.map((ex) => {
                  const top = Math.max(...ex.sets.map((x) => Number(x.peso) || 0))
                  return (
                    <li key={ex.nombre} className="py-2.5 first:pt-1 last:pb-0">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="min-w-0 truncate text-sm font-bold text-navy">{ex.nombre}</p>
                        <span className="shrink-0 text-[10px] font-bold text-slate-400">
                          {ex.sets.length} {ex.sets.length === 1 ? 'serie' : 'series'}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {ex.sets.map((x) => (
                          <span
                            key={x.id}
                            className={`rounded-md px-2 py-1 text-[11px] font-bold tabular-nums ring-1 ${
                              Number(x.peso) === top
                                ? 'bg-orange/10 text-navy ring-orange/30'
                                : 'bg-white text-slate-600 ring-slate-200'
                            }`}
                          >
                            {fmtKg(x.peso)} kg × {x.reps ?? '–'}
                          </span>
                        ))}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ol>

        {sessions.length > visibleSessions && (
          <button
            type="button"
            onClick={() => setVisibleSessions((v) => v + SESSIONS_STEP)}
            className="mt-4 w-full rounded-full bg-slate-100 py-2.5 text-xs font-bold text-navy transition hover:bg-slate-200"
          >
            Ver sesiones anteriores
          </button>
        )}
      </div>
    </div>
  )
}
