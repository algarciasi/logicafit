import { useEffect, useRef, useState } from 'react'
import {
  EASE_OUT,
  useMediaQuery,
  usePrefersReducedMotion,
} from '../hooks/useMotion'

const HIGHLIGHTS = [
  { number: '01', label: 'Tu entrenamiento del día' },
  { number: '02', label: 'Tus pautas de nutrición' },
  { number: '03', label: 'Tu progreso y Strava' },
]

/* Botón de envío con spinner */
export function AuthButton({ loading, children, loadingLabel }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="group flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-orange px-6 text-sm font-extrabold uppercase tracking-wider text-white shadow-[0_8px_20px_rgba(234,88,12,0.25)] transition-all hover:-translate-y-0.5 hover:bg-orange-dark hover:shadow-[0_12px_25px_rgba(234,88,12,0.3)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
    >
      {loading ? (
        <>
          <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
            <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
          <span className="sr-only">{loadingLabel}</span>
        </>
      ) : (
        <>
          {children}
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </>
      )}
    </button>
  )
}

/* Caja de error que entra con un pequeño desplazamiento */
export function AuthError({ children }) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <div
      role="alert"
      className="rounded-xl border border-red-100 bg-red-50 p-3"
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? 'none' : 'translate3d(0, -6px, 0)',
        transition: `opacity 400ms ${EASE_OUT}, transform 400ms ${EASE_OUT}`,
      }}
    >
      <p className="text-center text-xs font-semibold text-red-600">{children}</p>
    </div>
  )
}

/*
  Layout de autenticación: panel de marca a la izquierda (desde md)
  y formulario a la derecha.
*/
export default function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
  className = 'grid',
}) {
  const [mounted, setMounted] = useState(false)
  const reduced = usePrefersReducedMotion()
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)')
  const glowRef = useRef(null)
  const frame = useRef(0)

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true))
    return () => {
      cancelAnimationFrame(id)
      cancelAnimationFrame(frame.current)
    }
  }, [])

  const show = mounted || reduced

  const enter = (delay, distance = 20) => ({
    opacity: show ? 1 : 0,
    transform: show ? 'none' : `translate3d(0, ${distance}px, 0)`,
    transition: reduced
      ? 'none'
      : `opacity 900ms ${EASE_OUT} ${delay}ms, transform 900ms ${EASE_OUT} ${delay}ms`,
  })

  // El brillo naranja sigue al ratón dentro del panel
  const handlePointerMove = (e) => {
    if (!canHover || reduced || !glowRef.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      if (glowRef.current) {
        glowRef.current.style.left = `${x}px`
        glowRef.current.style.top = `${y}px`
      }
    })
  }

  return (
    <div className={`${className} min-h-[80vh] bg-surface-soft md:grid-cols-2`}>
      {/* Panel de marca */}
      <aside
        className="relative hidden overflow-hidden bg-navy md:block"
        onPointerMove={handlePointerMove}
      >
        <img
          src="/brand/alberto-gym.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-[60%_20%] opacity-35"
          style={{
            transform: `scale(${show ? 1.04 : 1.12})`,
            transition: reduced ? 'none' : `transform 2400ms ${EASE_OUT}`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/75 to-navy/30" />

        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange/20 blur-3xl transition-[left,top] duration-700 ease-out"
          style={{ left: '30%', top: '60%' }}
        />

        <div className="relative flex h-full flex-col justify-between p-10 lg:p-14">
          <p className="font-display text-2xl font-extrabold tracking-tight text-white" style={enter(100, 0)}>
            Lógica<span className="text-orange">Fit</span>
          </p>

          <div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] text-white lg:text-5xl">
              <span className="block" style={enter(200)}>
                Todo tu plan,
              </span>
              <span className="block text-slate-400" style={enter(320)}>
                en un solo sitio.
              </span>
            </h2>

            <ul className="mt-10 divide-y divide-white/10 border-y border-white/10">
              {HIGHLIGHTS.map((item, i) => (
                <li
                  key={item.number}
                  className="grid grid-cols-[42px_1fr] py-4"
                  style={enter(500 + i * 120)}
                >
                  <span className="pt-0.5 text-xs font-bold text-orange">{item.number}</span>
                  <span className="text-sm font-semibold text-slate-200">{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-slate-500" style={enter(900, 0)}>
            © {new Date().getFullYear()} Lógica Fit
          </p>
        </div>
      </aside>

      {/* Formulario */}
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <div style={enter(150)}>
            {eyebrow && (
              <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-orange">
                {eyebrow}
              </p>
            )}
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-navy">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-sm leading-6 text-text-secondary">{subtitle}</p>
            )}
          </div>

          <div className="mt-8" style={enter(300)}>
            {children}
          </div>

          {footer && (
            <div className="mt-8" style={enter(450)}>
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
