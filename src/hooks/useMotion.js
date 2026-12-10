import { useEffect, useRef, useState } from 'react'

/*
  Hooks de animación de Lógica Fit.
  Sin dependencias externas: IntersectionObserver + requestAnimationFrame.
  Todos respetan "prefers-reduced-motion".
*/

export function useMediaQuery(query) {
  const getMatch = () =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia(query).matches
      : false

  const [matches, setMatches] = useState(getMatch)

  useEffect(() => {
    if (!window.matchMedia) return
    const mq = window.matchMedia(query)
    const onChange = () => setMatches(mq.matches)
    onChange()
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [query])

  return matches
}

export function usePrefersReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}

/* Devuelve [ref, inView]. Con once=true deja de observar tras la primera vez. */
export function useInView({
  threshold = 0.2,
  rootMargin = '0px 0px -10% 0px',
  once = true,
} = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          if (once) observer.disconnect()
        } else if (!once) {
          setInView(false)
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold, rootMargin, once])

  return [ref, inView]
}

/*
  Progreso de scroll de un elemento, de 0 a 1.
  0 → la parte superior del elemento está en `start` (fracción del viewport).
  1 → la parte inferior del elemento ha llegado a `end`.
*/
export function useScrollProgress({ start = 0.85, end = 0.4, enabled = true } = {}) {
  const ref = useRef(null)
  const [progress, setProgress] = useState(enabled ? 0 : 1)

  useEffect(() => {
    if (!enabled) {
      setProgress(1)
      return
    }

    const el = ref.current
    if (!el) return

    let frame = 0

    const update = () => {
      frame = 0
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      const from = vh * start
      const to = vh * end
      const total = from - to + rect.height
      const value = (from - rect.top) / total
      setProgress(Math.min(1, Math.max(0, value)))
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [start, end, enabled])

  return [ref, progress]
}

export const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)'
