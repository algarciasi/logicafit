import { useEffect, useState } from 'react'
import { useInView, usePrefersReducedMotion } from '../../hooks/useMotion'

/*
  Contador animado que arranca al entrar en pantalla.
  Uso: <CountUp to={20} prefix="+" suffix=" años" />
       <CountUp to={2450} format={(n) => n.toLocaleString('es-ES')} />
  Si cambia `to`, vuelve a animar.
*/
export default function CountUp({
  to,
  prefix = '',
  suffix = '',
  duration = 1600,
  delay = 0,
  className = '',
  format = (n) => n,
}) {
  const [ref, inView] = useInView({ threshold: 0.6 })
  const reduced = usePrefersReducedMotion()
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!inView) return

    if (reduced) {
      setValue(to)
      return
    }

    let raf = 0
    let start = 0

    const tick = (now) => {
      if (!start) start = now
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(Math.round(eased * to))
      if (t < 1) raf = requestAnimationFrame(tick)
    }

    const timer = setTimeout(() => {
      raf = requestAnimationFrame(tick)
    }, delay)

    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(raf)
    }
  }, [inView, reduced, to, duration, delay])

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      <span className="sr-only">
        {prefix}
        {format(to)}
        {suffix}
      </span>
      <span aria-hidden="true">
        {prefix}
        {format(value)}
        {suffix}
      </span>
    </span>
  )
}
