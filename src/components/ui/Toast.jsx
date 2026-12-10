import { useCallback, useEffect, useRef, useState } from 'react'

/*
  Avisos flotantes (sustituyen a alert()).

  En una página:
    const [toast, showToast] = useToast()
    showToast('Guardado')                 // éxito
    showToast('No se pudo guardar', 'error')
    <Toast toast={toast} />

  Desde cualquier componente hijo, sin pasar props:
    import { notify } from '../ui/Toast'
    notify('Ejercicio guardado')
    notify('No se pudo borrar', 'error')
  Lo muestra el <Toast> de la página. Si la página no tiene ninguno,
  los errores salen con alert() para que nunca se pierdan.
*/

const EVENT = 'logicafit:toast'
let listeners = 0

export function notify(message, type = 'success') {
  if (typeof window === 'undefined') return
  if (listeners === 0) {
    if (type === 'error') window.alert(message)
    return
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { message, type } }))
}

export function useToast(duration = 3500) {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  const showToast = useCallback(
    (message, type = 'success') => {
      clearTimeout(timer.current)
      setToast({ message, type, id: Date.now() })
      timer.current = setTimeout(() => setToast(null), duration)
    },
    [duration],
  )

  // Escucha los avisos lanzados con notify() desde componentes hijos
  useEffect(() => {
    const handler = (e) => showToast(e.detail.message, e.detail.type)
    listeners += 1
    window.addEventListener(EVENT, handler)
    return () => {
      listeners -= 1
      window.removeEventListener(EVENT, handler)
    }
  }, [showToast])

  useEffect(() => () => clearTimeout(timer.current), [])

  return [toast, showToast]
}

const STYLES = {
  success: { ring: 'ring-emerald-500/30', icon: 'bg-emerald-500', path: 'M4 10.5l4 4 8-9' },
  error: { ring: 'ring-red-500/30', icon: 'bg-red-500', path: 'M6 6l8 8M14 6l-8 8' },
}

// offset: distancia al borde inferior (p. ej. 'bottom-28' si hay barra inferior)
export default function Toast({ toast, offset = 'bottom-6' }) {
  if (!toast) return null
  const style = STYLES[toast.type] || STYLES.success

  return (
    <div
      key={toast.id}
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={`fixed ${offset} left-1/2 z-[150] flex w-[calc(100%-3rem)] max-w-sm -translate-x-1/2 animate-fade-in-up items-center gap-3 rounded-2xl bg-navy px-4 py-3.5 text-sm font-semibold text-white shadow-2xl shadow-navy/30 ring-1 ${style.ring}`}
    >
      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${style.icon}`}>
        <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
          <path d={style.path} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="min-w-0 flex-1">{toast.message}</span>
    </div>
  )
}
