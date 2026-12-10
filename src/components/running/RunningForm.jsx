import { formatPace, parseTimeToSeconds } from '../../lib/running'

const FIELD =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-center text-lg font-bold tabular-nums text-navy placeholder:font-medium placeholder:text-slate-300 focus:border-orange focus:outline-none focus:ring-1 focus:ring-orange'
const LABEL = 'mb-2 block text-xs font-semibold text-navy-light'

export const PRESET_DISTANCES = [
  { label: '5K', value: 5 },
  { label: '10K', value: 10 },
  { label: '15K', value: 15 },
  { label: 'Media', long: 'Media maratón', value: 21.0975 },
  { label: 'Maratón', value: 42.195 },
  { label: 'Otra', value: 'custom' },
]

/* Km y etiqueta legible de lo que ha elegido el usuario ("Media maratón", "7,5 km") */
export function getDistance(data) {
  if (String(data.distancePreset) === 'custom') {
    const km = Number(String(data.customKm).replace(',', '.'))
    return { km, label: `${(km || 0).toLocaleString('es-ES', { maximumFractionDigits: 2 })} km` }
  }
  const preset = PRESET_DISTANCES.find((d) => String(d.value) === String(data.distancePreset))
  return { km: Number(data.distancePreset), label: preset?.long || preset?.label || `${data.distancePreset} km` }
}

export function getSeconds(data) {
  return parseTimeToSeconds({
    h: data.hours === '' ? 0 : data.hours,
    m: data.minutes === '' ? 0 : data.minutes,
    s: data.seconds === '' ? 0 : data.seconds,
  })
}

export default function RunningForm({ data, onChange, onSubmit }) {
  const set = (field) => (e) => onChange({ ...data, [field]: e.target.value })

  const { km } = getDistance(data)
  const seconds = getSeconds(data)
  const valid = km > 0 && seconds > 0
  const pace = valid ? seconds / km : null
  const isCustom = String(data.distancePreset) === 'custom'

  // Más rápido de 2:30/km a partir de 3 km es más rápido que el récord
  // mundial de 5K: casi seguro una errata (en distancias cortas sí es posible)
  const suspicious = pace !== null && km >= 3 && pace < 150

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (valid) onSubmit()
      }}
      className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8"
    >
      <p className="text-sm text-text-secondary">
        Dinos un resultado que ya has corrido (o crees que puedes correr) y calculamos tu ritmo y
        una predicción para otras distancias.
      </p>

      {/* Distancia: botones en vez de desplegable */}
      <fieldset className="mt-6">
        <legend className={LABEL}>Distancia</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {PRESET_DISTANCES.map((d) => {
            const active = String(data.distancePreset) === String(d.value)
            return (
              <button
                key={d.label}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...data, distancePreset: d.value })}
                className={`rounded-xl px-2 py-2.5 text-sm font-bold transition-all active:scale-95 ${
                  active
                    ? 'bg-navy text-white shadow-md'
                    : 'bg-surface-soft text-navy ring-1 ring-slate-200 hover:ring-orange/50'
                }`}
              >
                {d.label}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${isCustom ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <label className="mt-4 block">
            <span className={LABEL}>Distancia personalizada (km)</span>
            <input
              type="number"
              min="0.5"
              max="250"
              step="0.1"
              inputMode="decimal"
              required={isCustom}
              tabIndex={isCustom ? 0 : -1}
              className={FIELD}
              value={data.customKm}
              onChange={set('customKm')}
            />
          </label>
        </div>
      </div>

      <div className="mt-5">
        <span className={LABEL}>Tiempo</span>
        <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-start gap-2">
          {[
            ['hours', 'hh', 'horas', 0, 100],
            null,
            ['minutes', 'mm', 'min', 0, 59],
            null,
            ['seconds', 'ss', 'seg', 0, 59],
          ].map((f, i) =>
            f === null ? (
              <span key={i} aria-hidden="true" className="pt-2.5 text-lg font-bold text-slate-300">
                :
              </span>
            ) : (
              <label key={f[0]}>
                <input
                  type="number"
                  inputMode="numeric"
                  min={f[3]}
                  max={f[4]}
                  placeholder={f[1]}
                  aria-label={f[2]}
                  className={FIELD}
                  value={data[f[0]]}
                  onChange={set(f[0])}
                  onFocus={(e) => e.target.select()}
                />
                <span className="mt-1 block text-center text-[10px] text-text-secondary">{f[2]}</span>
              </label>
            )
          )}
        </div>
      </div>

      {/* Ritmo en vivo mientras escribe */}
      <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-surface-soft px-4 py-3">
        <span className="text-xs font-semibold text-text-secondary">Ritmo medio</span>
        <span
          className={`font-display text-lg font-extrabold tabular-nums transition-colors ${
            valid ? (suspicious ? 'text-red-600' : 'text-navy') : 'text-slate-300'
          }`}
        >
          {valid ? formatPace(pace) : '–:–– /km'}
        </span>
      </div>
      {suspicious && (
        <p className="mt-2 text-xs font-medium text-red-600">
          Es más rápido que el récord del mundo. Revisa la distancia o el tiempo.
        </p>
      )}

      <button
        type="submit"
        disabled={!valid}
        className="group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-orange-dark disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        Calcular mi ritmo
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
          →
        </span>
      </button>
      {!valid && (
        <p className="mt-2 text-xs text-text-secondary">Indica una distancia y un tiempo para calcular.</p>
      )}
    </form>
  )
}
