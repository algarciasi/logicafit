import { useEffect, useState } from 'react'
import { EASE_OUT, usePrefersReducedMotion } from '../hooks/useMotion'

/*
  Hero de las calculadoras (macros y running).
  Misma estructura que antes: foto arriba en móvil, foto de fondo en desktop.
  Añade entrada escalonada del texto y zoom suave de la foto.
*/
export default function CalcHero({
  image,
  imageAlt,
  objectPosition = 'object-[center_30%]',
  eyebrow,
  title,
  description,
  children,
}) {
  const [mounted, setMounted] = useState(false)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const show = mounted || reduced

  const enter = (delay, distance = 22) => ({
    opacity: show ? 1 : 0,
    transform: show ? 'none' : `translate3d(0, ${distance}px, 0)`,
    transition: reduced
      ? 'none'
      : `opacity 900ms ${EASE_OUT} ${delay}ms, transform 900ms ${EASE_OUT} ${delay}ms`,
  })

  return (
    <section className="relative flex w-full flex-col overflow-hidden pt-16 pb-0 sm:justify-center sm:pt-40 sm:pb-24 lg:pt-48 lg:pb-28">
      <div className="relative h-[38vh] min-h-[240px] w-full overflow-hidden sm:absolute sm:inset-0 sm:h-full sm:min-h-0">
        <img
          src={image}
          alt={imageAlt}
          fetchPriority="high"
          className={`h-full w-full object-cover ${objectPosition} opacity-100 sm:opacity-90`}
          style={{
            transform: `scale(${show ? 1.04 : 1.12})`,
            transition: reduced ? 'none' : `transform 2400ms ${EASE_OUT}`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/10 to-transparent sm:hidden" />
        <div className="absolute inset-0 hidden bg-navy/60 sm:block" />
        <div className="absolute inset-0 hidden w-full bg-gradient-to-r from-navy/95 via-navy/60 to-transparent sm:block md:w-3/4" />
        <div className="absolute inset-x-0 bottom-0 hidden h-32 bg-gradient-to-t from-surface-soft to-transparent sm:block lg:h-40" />
      </div>

      <div className="relative z-10 w-full bg-navy px-6 py-10 sm:bg-transparent sm:py-0 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <div className="max-w-2xl">
            <p
              className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-orange sm:text-sm"
              style={enter(100, 12)}
            >
              <span
                aria-hidden="true"
                className="h-px bg-orange"
                style={{
                  width: show ? 28 : 0,
                  transition: reduced ? 'none' : `width 900ms ${EASE_OUT} 300ms`,
                }}
              />
              {eyebrow}
            </p>
            <h1
              className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl"
              style={enter(220)}
            >
              {title}
            </h1>
            <p
              className="mt-5 max-w-lg text-base font-medium leading-relaxed text-slate-300 sm:mt-6 sm:text-lg"
              style={enter(360)}
            >
              {description}
            </p>
            {children && <div style={enter(480)}>{children}</div>}
          </div>
        </div>
      </div>
    </section>
  )
}
