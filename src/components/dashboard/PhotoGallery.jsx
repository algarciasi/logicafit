import { useMemo, useState } from 'react'
import { PHOTO_SLOTS } from '../../lib/notes'
import BeforeAfter from '../ui/BeforeAfter'

const fmt = (iso) =>
  new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })

/*
  Cambio físico: para cada ángulo busca la primera y la última foto
  subidas. Si hay dos distintas, muestra el comparador antes/después
  (se arrastra); si solo hay una, la muestra sola.
  `entries` llega ordenado de más antiguo a más reciente.
*/
export default function PhotoGallery({ entries = [] }) {
  const slots = useMemo(
    () =>
      PHOTO_SLOTS.map((slot) => {
        const withPhoto = entries.filter((e) => e[slot.key])
        if (withPhoto.length === 0) return null
        const first = withPhoto[0]
        const last = withPhoto[withPhoto.length - 1]
        return { ...slot, first, last, compare: first.id !== last.id }
      }).filter(Boolean),
    [entries]
  )

  const [activeKey, setActiveKey] = useState(null)

  if (slots.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-200 px-5 py-8 text-center text-sm font-medium text-slate-400">
        Sube fotos en tu registro semanal y aquí podrás comparar tu evolución.
      </p>
    )
  }

  const active = slots.find((s) => s.key === activeKey) || slots[0]

  return (
    <div>
      {/* Selector de ángulo */}
      {slots.length > 1 && (
        <div className="mb-4 flex gap-1 overflow-x-auto rounded-full bg-slate-100 p-1 [scrollbar-width:none]">
          {slots.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setActiveKey(s.key)}
              className={`shrink-0 flex-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-extrabold transition-all ${
                s.key === active.key ? 'bg-white text-navy shadow-sm' : 'text-slate-500 hover:text-navy'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      {active.compare ? (
        <>
          <BeforeAfter
            key={active.key}
            before={active.first[active.key]}
            after={active.last[active.key]}
            alt={active.label}
            className="w-full"
          />
          <div className="mt-2 flex justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            <span>Antes · {fmt(active.first.created_at)}</span>
            <span>Ahora · {fmt(active.last.created_at)}</span>
          </div>
        </>
      ) : (
        <figure>
          <img
            src={active.last[active.key]}
            alt={active.label}
            loading="lazy"
            className="aspect-[4/5] w-full rounded-[2rem] object-cover animate-fade-in"
          />
          <figcaption className="mt-2 text-center text-[11px] font-semibold text-slate-400">
            {fmt(active.last.created_at)} · Sube otra foto de este ángulo para ver la comparativa
          </figcaption>
        </figure>
      )}

      {/* Miniaturas de las fotos más recientes */}
      {slots.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-2">
          {slots.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setActiveKey(s.key)}
              aria-label={`Ver ${s.label}`}
              className={`overflow-hidden rounded-lg ring-2 transition-all ${
                s.key === active.key ? 'ring-orange' : 'ring-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={s.last[s.key]} alt="" loading="lazy" className="aspect-square w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
