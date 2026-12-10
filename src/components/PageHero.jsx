import { useEffect, useRef, useState } from "react"
import {
  EASE_OUT,
  useMediaQuery,
  usePrefersReducedMotion,
} from "../hooks/useMotion"

/*
  Hero de las páginas interiores (Planes, Calculadoras, Aprende, Conóceme…).
  Misma estructura y mismas props que antes. Añade:
    - entrada escalonada del texto
    - titular que sale de detrás de una máscara
    - zoom suave de la foto al cargar
    - parallax de la foto al hacer scroll (solo desktop)
*/
export default function PageHero({
  image,
  imageAlt,
  eyebrow,
  title,
  accent,
  description,
  secondary,
  children,
  objectPosition = "sm:object-[70%_25%]",
  mobileObjectPosition = "object-center",
  mobileImageHeight = "h-[42vh] min-h-[300px]",
  minHeight = "sm:min-h-[650px]",
}) {
  const [mounted, setMounted] = useState(false)
  const reduced = usePrefersReducedMotion()
  const isDesktop = useMediaQuery("(min-width: 640px)")
  const parallaxRef = useRef(null)

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(id)
  }, [])

  // Parallax (solo desktop; en móvil la foto se queda quieta)
  useEffect(() => {
    const el = parallaxRef.current
    if (!el) return

    if (!isDesktop || reduced) {
      el.style.transform = ""
      return
    }

    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      if (y > window.innerHeight * 1.2) return
      el.style.transform = `translate3d(0, ${y * 0.18}px, 0)`
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(frame)
    }
  }, [isDesktop, reduced])

  const show = mounted || reduced

  const enter = (delay, distance = 22) => ({
    opacity: show ? 1 : 0,
    transform: show ? "none" : `translate3d(0, ${distance}px, 0)`,
    transition: reduced
      ? "none"
      : `opacity 900ms ${EASE_OUT} ${delay}ms, transform 900ms ${EASE_OUT} ${delay}ms`,
  })

  const line = (delay) => ({
    transform: show ? "none" : "translate3d(0, 110%, 0)",
    transition: reduced ? "none" : `transform 1100ms ${EASE_OUT} ${delay}ms`,
  })

  return (
    <section className="relative overflow-hidden bg-navy">
      {/*
        MOBILE:
        La imagen vive como bloque independiente.

        DESKTOP:
        La imagen pasa a ser fondo del hero.
      */}
      <div
        className={`relative w-full overflow-hidden ${mobileImageHeight} sm:absolute sm:inset-0 sm:h-full sm:min-h-0`}
      >
        <div ref={parallaxRef} className="h-full w-full sm:will-change-transform">
          <img
            src={image}
            alt={imageAlt}
            fetchPriority="high"
            className={`h-full w-full object-cover ${mobileObjectPosition} ${objectPosition}`}
            style={{
              transform: `scale(${show ? 1.06 : 1.14})`,
              transition: reduced ? "none" : `transform 2400ms ${EASE_OUT}`,
            }}
          />
        </div>

        {/* Mobile: fundido suave hacia el bloque navy */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-navy to-transparent sm:hidden" />

        {/* Desktop: overlay general muy ligero */}
        <div className="absolute inset-0 hidden bg-navy/15 sm:block" />

        {/* Desktop: oscurecemos solo la zona donde vive el copy */}
        <div className="absolute inset-0 hidden bg-gradient-to-r from-navy/95 via-navy/55 via-[42%] to-transparent to-[72%] sm:block" />
      </div>

      {/* Contenido */}
      <div
        className={`relative z-10 bg-navy px-6 pb-14 pt-7 sm:flex sm:items-center sm:bg-transparent sm:pb-20 sm:pt-32 lg:px-8 ${minHeight}`}
      >
        <div className="mx-auto w-full max-w-7xl">
          <div className="max-w-[680px]">
            {eyebrow && (
              <p
                className="flex items-center gap-3 text-sm font-semibold text-brand-yellow"
                style={enter(100, 12)}
              >
                <span
                  aria-hidden="true"
                  className="h-px bg-current"
                  style={{
                    width: show ? 28 : 0,
                    transition: reduced ? "none" : `width 900ms ${EASE_OUT} 300ms`,
                  }}
                />
                {eyebrow}
              </p>
            )}

            {/* Titular: cada parte sale de detrás de una máscara */}
            <h1 className="mt-4 font-display text-[2.8rem] font-extrabold leading-[0.98] tracking-[-0.045em] text-white sm:mt-5 sm:text-6xl lg:text-[4.6rem]">
              <span className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
                <span className="inline-block" style={line(200)}>
                  {title}
                </span>
              </span>

              {accent && (
                <span className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
                  <span className="brand-gradient-text inline-block" style={line(340)}>
                    {accent}
                  </span>
                </span>
              )}
            </h1>

            {description && (
              <p
                className="mt-6 max-w-xl text-base leading-7 text-slate-200 sm:text-lg sm:leading-8"
                style={enter(560)}
              >
                {description}
              </p>
            )}

            {secondary && (
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400" style={enter(660)}>
                {secondary}
              </p>
            )}

            {children && (
              <div className="mt-8" style={enter(760)}>
                {children}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
