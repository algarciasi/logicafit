import { useMemo, useState } from 'react'
import { DIAS_SEMANA } from '../../../lib/routines'
import { demoRoutineEntries } from '../demoData'

// 1 = lunes … 7 = domingo (misma convención que la app)
const todayAppDay = () => {
  const d = new Date().getDay()
  return d === 0 ? 7 : d
}

const SHORT = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

/*
  "La última vez" de ejemplo: un peso estable por ejercicio, calculado a
  partir del nombre para que no cambie entre visitas.
*/
function fakeLastWeight(name = '') {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return 20 + (h % 13) * 5 // 20 … 80 kg en saltos de 5
}

const fmtKg = (n) => String(n).replace('.', ',')

function DemoExerciseItem({ entry, position, done, onDone }) {
  const [open, setOpen] = useState(false)
  const nombre = entry.ejercicios?.nombre || 'Ejercicio'
  const numSeries = Math.max(1, Number(entry.series_objetivo) || 1)
  const reps = entry.reps_objetivo ?? '-'
  const last = fakeLastWeight(nombre)

  const emptySets = () =>
    Array.from({ length: numSeries }, (_, i) => ({ serie: i + 1, peso: '', reps: Number.isFinite(Number(reps)) ? String(reps) : '' }))

  const [sets, setSets] = useState(emptySets)

  const videoUrl =
    entry.ejercicios?.video_url ||
    `https://www.youtube.com/results?search_query=${encodeURIComponent(`${nombre} tecnica ejercicio`)}`

  const setField = (index, key, value) => {
    const re = key === 'peso' ? /^\d{0,3}([.,]\d{0,2})?$/ : /^\d{0,2}$/
    if (!re.test(value)) return
    setSets((cur) => cur.map((s, i) => (i === index ? { ...s, [key]: value } : s)))
  }

  const repeatLast = () =>
    setSets((cur) => cur.map((s) => (s.peso === '' ? { ...s, peso: fmtKg(last) } : s)))

  const filled = sets.filter((s) => s.peso !== '' && s.reps !== '').length

  const save = () => {
    if (filled === 0) return
    onDone()
    setOpen(false)
    setSets(emptySets())
  }

  return (
    <div
      className={`overflow-hidden rounded-2xl bg-white shadow-sm ring-1 transition-all ${
        done ? 'ring-emerald-300' : 'ring-slate-100'
      }`}
    >
      <div className="flex items-center gap-3 p-2.5">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${
            done ? 'bg-emerald-50 text-emerald-600' : 'bg-orange/10 text-orange'
          }`}
        >
          {done ? (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <span className="font-display text-[11px] font-extrabold">{String(position).padStart(2, '0')}</span>
          )}
        </div>

        <a href={videoUrl} target="_blank" rel="noopener noreferrer" className="group min-w-0 flex-1">
          <p className="flex items-center gap-1 truncate font-display text-[12px] font-extrabold text-navy transition-colors group-hover:text-orange">
            <span className="truncate">{nombre}</span>
            <svg className="h-3 w-3 shrink-0 text-slate-300 group-hover:text-orange" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </p>
          <p className="mt-0.5 text-[9px] font-extrabold text-slate-400">
            {entry.series_objetivo} × {reps}
          </p>
        </a>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={`Registrar series de ${nombre}`}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all active:scale-95 ${
            open ? 'brand-gradient text-navy shadow-md' : 'bg-slate-50 text-slate-400 ring-1 ring-slate-200/60'
          }`}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
      </div>

      {entry.notas_entrenador && (
        <p className="mx-3 mb-2.5 border-l-2 border-orange/50 pl-2 text-[10px] font-medium leading-4 text-slate-500">
          {entry.notas_entrenador}
        </p>
      )}

      {/* Cuaderno (altura animada) */}
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="border-t border-slate-100 bg-slate-50/70 p-3">
            <div className="mb-2.5 flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-2 ring-1 ring-slate-200">
              <p className="text-[9px] font-bold text-slate-500">
                <span className="font-extrabold uppercase tracking-wider text-slate-400">Última vez · </span>
                {fmtKg(last)} kg × {reps}
              </p>
              <button
                type="button"
                onClick={repeatLast}
                tabIndex={open ? 0 : -1}
                className="shrink-0 rounded-md bg-navy/5 px-2 py-1 text-[9px] font-extrabold text-navy transition hover:bg-navy hover:text-white"
              >
                Repetir
              </button>
            </div>

            <div className="mb-1 grid grid-cols-[28px_1fr_1fr] gap-2 px-0.5 text-[8px] font-extrabold uppercase text-slate-400">
              <span>#</span>
              <span>Kg</span>
              <span>Reps</span>
            </div>
            <div className="space-y-1.5">
              {sets.map((s, i) => {
                const ok = s.peso !== '' && s.reps !== ''
                return (
                  <div key={s.serie} className="grid grid-cols-[28px_1fr_1fr] items-center gap-2">
                    <span
                      className={`flex h-8 items-center justify-center rounded-lg text-[10px] font-extrabold transition-colors ${
                        ok ? 'bg-orange/15 text-orange' : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {s.serie}
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={s.peso}
                      placeholder={fmtKg(last)}
                      tabIndex={open ? 0 : -1}
                      aria-label={`Peso serie ${s.serie}`}
                      onChange={(e) => setField(i, 'peso', e.target.value)}
                      className="h-8 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-bold text-navy outline-none placeholder:font-medium placeholder:text-slate-300 focus:border-orange focus:ring-1 focus:ring-orange"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={s.reps}
                      placeholder={String(reps)}
                      tabIndex={open ? 0 : -1}
                      aria-label={`Repeticiones serie ${s.serie}`}
                      onChange={(e) => setField(i, 'reps', e.target.value)}
                      className="h-8 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-bold text-navy outline-none placeholder:font-medium placeholder:text-slate-300 focus:border-orange focus:ring-1 focus:ring-orange"
                    />
                  </div>
                )
              })}
            </div>

            <button
              type="button"
              onClick={save}
              disabled={filled === 0}
              tabIndex={open ? 0 : -1}
              className="brand-button mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-extrabold disabled:opacity-50"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
              {filled > 0 ? `Guardar ${filled} ${filled === 1 ? 'serie' : 'series'}` : 'Rellena una serie'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function EntrenoTab() {
  const days = useMemo(
    () =>
      DIAS_SEMANA.map((dia) => ({
        dia,
        items: demoRoutineEntries.filter((e) => e.dia_semana === dia.value),
      })),
    []
  )

  const trainingDays = days.filter((d) => d.items.length > 0)
  const today = todayAppDay()

  const [selected, setSelected] = useState(() => {
    // Hoy si toca entreno; si no, el siguiente día con entreno
    for (let i = 0; i < 7; i++) {
      const v = ((today - 1 + i) % 7) + 1
      if (days[v - 1].items.length > 0) return v
    }
    return 1
  })
  const [doneIds, setDoneIds] = useState({})

  const current = days[selected - 1]
  const doneCount = current.items.filter((e) => doneIds[e.id]).length
  const progress = current.items.length ? doneCount / current.items.length : 0

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-orange">Tu plan activo</p>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-navy">Entrenamiento</h2>
        <p className="mt-2 text-[11px] font-medium leading-relaxed text-slate-500">
          Toca un ejercicio para ver la técnica en vídeo. Con el cuaderno apuntas tus pesos: pruébalo.
        </p>
      </div>

      {/* Selector de día */}
      <div className="grid grid-cols-7 gap-1">
        {days.map(({ dia, items }, i) => {
          const isSel = dia.value === selected
          const has = items.length > 0
          return (
            <button
              key={dia.value}
              type="button"
              disabled={!has}
              onClick={() => setSelected(dia.value)}
              aria-label={dia.label}
              aria-pressed={isSel}
              className={`relative flex h-11 flex-col items-center justify-center rounded-xl text-[11px] font-extrabold transition-all ${
                isSel
                  ? 'bg-navy text-white shadow-md'
                  : has
                    ? 'bg-white text-navy ring-1 ring-slate-200 hover:ring-orange/50'
                    : 'text-slate-300'
              }`}
            >
              {SHORT[i]}
              {has && (
                <span className={`mt-0.5 h-1 w-1 rounded-full ${isSel ? 'bg-orange' : 'bg-slate-300'}`} />
              )}
              {dia.value === today && (
                <span className="absolute -top-1 right-0.5 rounded-full bg-orange px-1 text-[6px] font-extrabold uppercase text-white">
                  Hoy
                </span>
              )}
            </button>
          )
        })}
      </div>

      {trainingDays.length > 0 && (
        <div key={selected} className="animate-fade-in">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <h3 className="font-display text-lg font-extrabold text-navy">{current.dia.label}</h3>
              <p className="text-[10px] font-semibold text-slate-400">
                {doneCount} de {current.items.length} ejercicios hechos
              </p>
            </div>
            <span className="font-display text-sm font-extrabold tabular-nums text-orange">
              {Math.round(progress * 100)}%
            </span>
          </div>

          <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-200/70">
            <div
              className="brand-gradient h-full rounded-full transition-[width] duration-700 ease-out"
              style={{ width: `${progress * 100}%` }}
            />
          </div>

          <div className="flex flex-col gap-2">
            {current.items.map((it, index) => (
              <DemoExerciseItem
                key={it.id}
                entry={it}
                position={index + 1}
                done={!!doneIds[it.id]}
                onDone={() => setDoneIds((p) => ({ ...p, [it.id]: true }))}
              />
            ))}
          </div>

          {doneCount === current.items.length && current.items.length > 0 && (
            <p className="mt-4 animate-fade-in-up rounded-xl bg-emerald-50 px-3 py-2.5 text-center text-[11px] font-bold text-emerald-700">
              Sesión completada. En la app real, estos pesos alimentan tu gráfica de Rendimiento.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
