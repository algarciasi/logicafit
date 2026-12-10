import { useEffect, useState } from 'react'
import { MEASUREMENT_FIELDS, PHOTO_SLOTS, addProgressEntry } from '../../lib/notes'
import { uploadProgressPhoto } from '../../lib/storage'
import { notify } from '../ui/Toast'

// 1. DICCIONARIO DE LÍMITES ESTRICTOS
// (la columna del brazo se llama "biceps"; con la clave "brazo" no se
// aplicaba ningún límite)
const LIMITS = {
  peso: 200,
  pecho: 150,
  hombros: 90,
  biceps: 70,
  cintura: 200,
  cadera: 200,
  cuadriceps: 100,
  gemelo: 70
}

export default function ProgressForm({ clientId, onSaved }) {
  const [values, setValues] = useState({})
  const [photos, setPhotos] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [open, setOpen] = useState(false)
  const [previews, setPreviews] = useState({})

  // Miniaturas locales de las fotos elegidas (se liberan al cambiar/cerrar)
  useEffect(() => {
    const urls = {}
    Object.entries(photos).forEach(([key, file]) => {
      if (file) urls[key] = URL.createObjectURL(file)
    })
    setPreviews(urls)
    return () => Object.values(urls).forEach((u) => URL.revokeObjectURL(u))
  }, [photos])

  // 2. FUNCIÓN INTERCEPTORA: Valida decimales y límites máximos
  const setField = (key) => (e) => {
    let val = e.target.value

    if (val === '') {
      setValues((v) => ({ ...v, [key]: '' }))
      return
    }

    // Permitir solo números y hasta 2 decimales (acepta punto o coma)
    const regex = /^\d*[.,]?\d{0,2}$/
    if (!regex.test(val)) return // Si incumple, ignora la tecla pulsada

    // Reemplazamos coma por punto para que Number() no falle
    const numVal = Number(val.replace(',', '.'))
    const maxLimit = LIMITS[key] || 999 

    if (numVal < 0 || numVal > maxLimit) return

    setValues((v) => ({ ...v, [key]: val }))
  }

  const setPhoto = (key) => (e) => setPhotos((p) => ({ ...p, [key]: e.target.files?.[0] || null }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const measurements = {}
    MEASUREMENT_FIELDS.forEach(({ key }) => {
      if (values[key]) {
        // Aseguramos que se guarde con punto decimal
        measurements[key] = Number(values[key].replace(',', '.'))
      }
    })

    for (const { key } of PHOTO_SLOTS) {
      const file = photos[key]
      if (file) {
        const { url, error: uploadError } = await uploadProgressPhoto(clientId, file, key)
        if (uploadError) {
          setError(uploadError)
          setSaving(false)
          return
        }
        measurements[key] = url
      }
    }

    if (Object.keys(measurements).length === 0) {
      setError({ message: 'Rellena al menos una medida o sube una foto.' })
      setSaving(false)
      return
    }

    const { error: insertError } = await addProgressEntry(clientId, measurements)
    setSaving(false)
    if (insertError) {
      setError(insertError)
      return
    }
    setValues({})
    setPhotos({})
    setOpen(false)
    notify('Registro guardado. Buen trabajo.')
    onSaved()
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-orange/30 px-4 py-4 text-sm font-bold text-orange transition-all hover:border-orange hover:bg-orange/5 active:scale-[0.98]"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange/10 transition-transform duration-300 group-hover:rotate-90">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 5v14M5 12h14" />
          </svg>
        </span>
        Registrar medidas de esta semana
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100 animate-fade-in">
      
      <div className="mb-6 flex items-center justify-between">
        <h3 className="font-display text-xl font-extrabold text-navy">Registro de esta semana</h3>
        <button type="button" onClick={() => setOpen(false)} className="text-sm font-semibold text-slate-400 transition-colors hover:text-navy">
          Cancelar
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {MEASUREMENT_FIELDS.map(({ key, label, unit }) => {
          const max = LIMITS[key] || ''
          return (
            <div key={key}>
              <label className="mb-1.5 block text-[11px] font-extrabold text-navy">
                {label} ({unit})
              </label>
              <input
                type="text" // Pasamos a text para que la regex funcione mejor en móviles
                inputMode="decimal" // Levanta el teclado numérico con coma
                value={values[key] || ''}
                onChange={setField(key)} 
                placeholder={max ? `Máx: ${max}` : ''}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-navy outline-none transition-colors focus:border-orange focus:bg-white focus:ring-1 focus:ring-orange"
              />
            </div>
          )
        })}
      </div>

      <div className="mt-6">
        <p className="mb-3 text-[11px] font-extrabold text-navy">Fotos (opcional)</p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {PHOTO_SLOTS.map(({ key, label }) => (
            <div key={key}>
              <p className="mb-1 text-[10px] font-bold text-slate-500">{label}</p>
              <div className={`relative flex aspect-[4/5] cursor-pointer items-center justify-center overflow-hidden rounded-xl border bg-slate-50 transition-colors hover:bg-slate-100 focus-within:border-orange focus-within:ring-1 focus-within:ring-orange ${
                previews[key] ? 'border-orange/40' : 'border-dashed border-slate-300'
              }`}>
                {previews[key] ? (
                  <>
                    <img src={previews[key]} alt={`Vista previa: ${label}`} className="absolute inset-0 h-full w-full object-cover animate-fade-in" />
                    <span className="absolute bottom-1.5 right-1.5 rounded-full bg-navy/80 px-2 py-0.5 text-[9px] font-bold text-white">
                      Cambiar
                    </span>
                  </>
                ) : (
                  <span className="flex flex-col items-center gap-1 px-2 text-[10px] font-medium text-slate-400">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h1.5l1.5-2h8l1.5 2H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z M12 16a3 3 0 100-6 3 3 0 000 6z" />
                    </svg>
                    Añadir foto
                  </span>
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={setPhoto(key)} 
                  aria-label={`Foto: ${label}`}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0" 
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-bold text-red-600">
          {error.message}
        </p>
      )}

      <div className="mt-6 flex justify-start">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-orange px-8 py-3 text-sm font-bold text-white shadow-md shadow-orange/20 transition-all hover:bg-orange-dark hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
        >
          {saving ? 'Guardando…' : 'Guardar registro'}
        </button>
      </div>
      
    </form>
  )
}