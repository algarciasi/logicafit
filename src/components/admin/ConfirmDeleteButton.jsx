import { useEffect, useRef, useState } from 'react'

/*
  Borrar en dos toques: el primero pide confirmación ("¿Borrar?"),
  el segundo borra. Si no se confirma en 3 s, vuelve a su estado normal.
  onConfirm puede ser async: mientras termina, el botón queda bloqueado.
*/
export default function ConfirmDeleteButton({
  onConfirm,
  label = 'elemento',
  title = 'Eliminar',
  shape = 'rounded-lg',
}) {
  const [armed, setArmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const timer = useRef(null)
  const mounted = useRef(true)

  useEffect(
    () => () => {
      mounted.current = false
      clearTimeout(timer.current)
    },
    [],
  )

  const handleClick = async (e) => {
    e.stopPropagation()
    if (!armed) {
      setArmed(true)
      timer.current = setTimeout(() => setArmed(false), 3000)
      return
    }
    clearTimeout(timer.current)
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      // El elemento puede haber desaparecido tras borrarse
      if (mounted.current) {
        setBusy(false)
        setArmed(false)
      }
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      className={`flex h-8 items-center justify-center ${shape} ring-1 transition-all duration-300 disabled:opacity-50 ${
        armed
          ? 'w-auto bg-red-500 px-2.5 text-[11px] font-bold text-white ring-red-500'
          : 'w-8 bg-white text-slate-400 ring-slate-200 hover:bg-red-50 hover:text-red-500'
      }`}
      aria-label={armed ? `Confirmar eliminar ${label}` : `Eliminar ${label}`}
      title={armed ? 'Pulsa otra vez para borrar' : title}
    >
      {armed ? (
        busy ? 'Borrando…' : '¿Borrar?'
      ) : (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      )}
    </button>
  )
}
