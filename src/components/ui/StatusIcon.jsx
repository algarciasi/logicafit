import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from '../../hooks/useMotion'

const CIRCLE = 176 // 2 · π · 28

const COLORS = {
  loading: 'text-orange',
  ok: 'text-emerald-500',
  error: 'text-red-500',
}

/*
  Icono de estado animado: el círculo y el símbolo se dibujan solos.
  status: 'loading' | 'ok' | 'error'
*/
export default function StatusIcon({ status = 'loading', className = '' }) {
  const reduced = usePrefersReducedMotion()
  const [drawn, setDrawn] = useState(false)

  useEffect(() => {
    setDrawn(false)
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setDrawn(true))
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [status])

  const t = (ms, delay = 0) =>
    reduced ? 'none' : `stroke-dashoffset ${ms}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`

  const loading = status === 'loading'

  return (
    <div className={`mx-auto h-16 w-16 ${COLORS[status]} ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={`h-16 w-16 ${loading ? 'animate-spin' : ''}`}
      >
        <circle cx="32" cy="32" r="28" stroke="currentColor" strokeOpacity="0.15" strokeWidth="4" />
        <circle
          cx="32"
          cy="32"
          r="28"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={CIRCLE}
          strokeDashoffset={loading ? CIRCLE * 0.72 : drawn ? 0 : CIRCLE}
          transform="rotate(-90 32 32)"
          style={{ transition: loading ? 'none' : t(700) }}
        />

        {status === 'ok' && (
          <path
            d="M20 33l8 8 16-17"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="40"
            strokeDashoffset={drawn ? 0 : 40}
            style={{ transition: t(500, 400) }}
          />
        )}

        {status === 'error' && (
          <>
            <path
              d="M24 24l16 16"
              stroke="currentColor"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray="23"
              strokeDashoffset={drawn ? 0 : 23}
              style={{ transition: t(350, 400) }}
            />
            <path
              d="M40 24L24 40"
              stroke="currentColor"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray="23"
              strokeDashoffset={drawn ? 0 : 23}
              style={{ transition: t(350, 600) }}
            />
          </>
        )}
      </svg>
    </div>
  )
}
