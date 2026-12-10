import { useEffect, useRef, useState } from 'react'
import { useInView, usePrefersReducedMotion } from '../../hooks/useMotion'

/*
  Comparador antes/después: arrastra la línea (ratón o dedo) o usa las
  flechas del teclado. Al aparecer en pantalla hace un pequeño "vaivén"
  para que se entienda que se puede mover.
*/
export default function BeforeAfter({ before, after, alt, className = '' }) {
  const [pos, setPos] = useState(50)
  const [animating, setAnimating] = useState(false)
  const [viewRef, inView] = useInView({ threshold: 0.5 })
  const reduced = usePrefersReducedMotion()
  const boxRef = useRef(null)
  const dragging = useRef(false)

  // Vaivén de presentación (una sola vez)
  useEffect(() => {
    if (!inView || reduced) return
    const steps = [
      [0, 32],
      [650, 68],
      [1300, 50],
    ]
    setAnimating(true)
    const timers = steps.map(([delay, value]) => setTimeout(() => setPos(value), delay))
    timers.push(setTimeout(() => setAnimating(false), 1950))
    return () => timers.forEach(clearTimeout)
  }, [inView, reduced])

  const updateFromPointer = (clientX) => {
    const rect = boxRef.current?.getBoundingClientRect()
    if (!rect) return
    const value = ((clientX - rect.left) / rect.width) * 100
    setPos(Math.min(100, Math.max(0, value)))
  }

  const onPointerDown = (e) => {
    dragging.current = true
    setAnimating(false)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    updateFromPointer(e.clientX)
  }

  const onPointerMove = (e) => {
    if (dragging.current) updateFromPointer(e.clientX)
  }

  const stopDragging = () => {
    dragging.current = false
  }

  const transition = animating ? 'all 600ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none'

  return (
    <div ref={viewRef} className={className}>
      <div
        ref={boxRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        className="relative aspect-[4/5] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[2rem] bg-slate-800 shadow-[0_20px_40px_rgba(0,0,0,0.25)] ring-orange/60 has-[:focus-visible]:ring-4"
      >
        {/* Después (fondo) */}
        <img
          src={after}
          alt={`${alt}: después`}
          loading="lazy"
          draggable="false"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Antes (recortado) */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)`, transition }}
        >
          <img
            src={before}
            alt={`${alt}: antes`}
            loading="lazy"
            draggable="false"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>

        {/* Etiquetas */}
        <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-navy/70 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
          Antes
        </span>
        <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-orange px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white">
          Después
        </span>

        {/* Línea + tirador */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white"
          style={{ left: `${pos}%`, transition }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-0.5 rounded-full bg-white text-navy shadow-lg">
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none">
              <path d="M8 5l-5 5 5 5M12 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Control accesible por teclado */}
        <input
          type="range"
          min="0"
          max="100"
          value={Math.round(pos)}
          onChange={(e) => {
            setAnimating(false)
            setPos(Number(e.target.value))
          }}
          aria-label={`Comparar antes y después: ${alt}`}
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        />
      </div>
    </div>
  )
}
