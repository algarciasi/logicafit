import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from './ui/Reveal'
import {
  useInView,
  useMediaQuery,
  usePrefersReducedMotion,
} from '../hooks/useMotion'

/* Capturas disponibles. Si añades una nueva (p. ej. app-entreno.png),
   créala aquí y asígnala en FEATURES. */
const SCREENS = {
  inicio: {
    src: '/brand/app-inicio.png',
    alt: 'Pantalla de inicio de la app Lógica Fit',
  },
  progreso: {
    src: '/brand/app-progreso.png',
    alt: 'Pantalla de progreso de la app Lógica Fit',
  },
  dieta: {
    src: '/brand/app-dieta.png',
    alt: 'Plan de nutrición en la app Lógica Fit',
  },
}
const SCREEN_KEYS = Object.keys(SCREENS)

const FEATURES = [
  {
    number: '01',
    title: 'Tu entrenamiento',
    description:
      'Rutinas organizadas por días, ejercicios, series, repeticiones y vídeos de referencia.',
    screen: 'inicio',
  },
  {
    number: '02',
    title: 'Tu progreso',
    description:
      'Peso, medidas, cargas y evolución para tomar decisiones con datos reales.',
    screen: 'progreso',
  },
  {
    number: '03',
    title: 'Tu nutrición',
    description:
      'Pautas y planificación nutricional siempre disponibles desde el móvil.',
    screen: 'dieta',
  },
  {
    number: '04',
    title: 'Todo conectado',
    description:
      'Registro de entrenamientos y sincronización con Strava para centralizar tu actividad.',
    screen: 'progreso',
  },
]

const AUTOPLAY_MS = 5000

/* Móvil con las 3 capturas apiladas: cambia de pantalla con fundido */
function PhoneMockup({ activeKey, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-[#111827] p-[5px] shadow-[0_30px_90px_rgba(0,0,0,0.45)]">
        <div className="overflow-hidden rounded-[2.2rem] bg-white">
          <div className="relative flex h-8 items-center justify-between bg-[#F8FAFC] px-5">
            <span className="text-[9px] font-bold text-navy">9:41</span>

            <div className="absolute left-1/2 top-1.5 h-4 w-16 -translate-x-1/2 rounded-full bg-black" />

            <div className="flex items-center gap-1">
              <div className="h-2 w-3 rounded-sm bg-navy/70" />
              <div className="h-2 w-4 rounded-[2px] border border-navy/50 p-[1px]">
                <div className="h-full w-3/4 rounded-[1px] bg-navy" />
              </div>
            </div>
          </div>

          <div className="grid">
            {SCREEN_KEYS.map((key) => {
              const isActive = key === activeKey
              return (
                <img
                  key={key}
                  src={SCREENS[key].src}
                  alt={isActive ? SCREENS[key].alt : ''}
                  aria-hidden={!isActive}
                  loading="lazy"
                  decoding="async"
                  className="col-start-1 row-start-1 block h-auto w-full transition-opacity duration-700 ease-out"
                  style={{ opacity: isActive ? 1 : 0 }}
                />
              )
            })}
          </div>

          <div className="flex h-5 items-center justify-center bg-[#F8FAFC]">
            <div className="h-1 w-20 rounded-full bg-navy/20" />
          </div>
        </div>
      </div>
    </div>
  )
}

/* Barra que se llena durante el autoplay */
function ProgressLine({ running, duration }) {
  const [filled, setFilled] = useState(false)

  useEffect(() => {
    if (!running) return
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setFilled(true))
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [running])

  return (
    <span
      className="block h-full bg-orange"
      style={{
        width: running ? (filled ? '100%' : '0%') : '100%',
        transition: running && filled ? `width ${duration}ms linear` : 'none',
      }}
    />
  )
}

export default function AppShowcase() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [autoplay, setAutoplay] = useState(true)
  const [sectionRef, inView] = useInView({ threshold: 0.3, once: false })
  const reduced = usePrefersReducedMotion()
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)')

  const tiltRef = useRef(null)
  const tiltFrame = useRef(0)

  const active = FEATURES[activeIndex]
  const sideKeys = SCREEN_KEYS.filter((key) => key !== active.screen)
  const running = autoplay && inView && !reduced

  // Autoplay: avanza solo mientras la sección está en pantalla
  useEffect(() => {
    if (!running) return
    const id = setTimeout(
      () => setActiveIndex((i) => (i + 1) % FEATURES.length),
      AUTOPLAY_MS,
    )
    return () => clearTimeout(id)
  }, [activeIndex, running])

  useEffect(() => () => cancelAnimationFrame(tiltFrame.current), [])

  const selectFeature = (index) => {
    setAutoplay(false)
    setActiveIndex(index)
  }

  // Inclinación 3D siguiendo el ratón (solo desktop con ratón)
  const handlePointerMove = (e) => {
    if (!canHover || reduced || !tiltRef.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5

    cancelAnimationFrame(tiltFrame.current)
    tiltFrame.current = requestAnimationFrame(() => {
      if (!tiltRef.current) return
      tiltRef.current.style.transform = `perspective(1400px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`
    })
  }

  const handlePointerLeave = () => {
    cancelAnimationFrame(tiltFrame.current)
    if (tiltRef.current) tiltRef.current.style.transform = ''
  }

  return (
    <section
      ref={sectionRef}
      className="overflow-hidden bg-navy py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Intro */}
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal
              as="p"
              className="mb-5 text-xs font-bold uppercase tracking-[0.24em] text-orange sm:text-sm"
            >
              Seguimiento desde cualquier lugar
            </Reveal>

            <h2 className="font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
              <Reveal as="span" className="block" delay={100}>
                Yo preparo el plan.
              </Reveal>
              <Reveal as="span" className="block" delay={200}>
                Tú sabes qué hacer
              </Reveal>
              <Reveal as="span" className="block text-slate-400" delay={300}>
                cada día.
              </Reveal>
            </h2>
          </div>

          <Reveal delay={400} className="lg:col-span-4 lg:col-start-9">
            <p className="text-lg leading-8 text-slate-300">
              Tu entrenamiento, nutrición y progreso están organizados en Lógica
              Fit para que no dependas de PDFs, notas o Excels.
            </p>
          </Reveal>
        </div>

        {/* App visual */}
        <div className="mt-20 grid gap-14 lg:grid-cols-12 lg:items-center">
          <div
            className="relative min-h-[560px] lg:col-span-7"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            {/* Glow de fondo */}
            <div className="absolute left-1/2 top-1/2 h-[430px] w-[430px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange/10 blur-3xl" />

            <div
              ref={tiltRef}
              className="absolute inset-0 transition-transform duration-500 ease-out"
            >
              {/* Móvil izquierdo */}
              <Reveal
                delay={250}
                direction="right"
                className="absolute left-[5%] top-20 z-10 w-[190px] -rotate-[6deg] sm:w-[230px]"
              >
                <PhoneMockup activeKey={sideKeys[0]} className="opacity-80" />
              </Reveal>

              {/* Móvil central: muestra la pantalla de la función activa */}
              <Reveal
                delay={100}
                className="absolute left-1/2 top-0 z-30 w-[230px] -translate-x-1/2 sm:w-[285px]"
              >
                <PhoneMockup activeKey={active.screen} />
              </Reveal>

              {/* Móvil derecho */}
              <Reveal
                delay={350}
                direction="left"
                className="absolute right-[5%] top-20 z-20 w-[190px] rotate-[6deg] sm:w-[230px]"
              >
                <PhoneMockup activeKey={sideKeys[1]} className="opacity-80" />
              </Reveal>
            </div>
          </div>

          {/* Features: clicables, con autoplay y barra de progreso */}
          <div className="lg:col-span-5">
            <div
              className="divide-y divide-white/10 border-y border-white/10"
              aria-label="Funciones de la app"
            >
              {FEATURES.map((feature, i) => {
                const isActive = i === activeIndex
                return (
                  <Reveal key={feature.number} delay={150 + i * 100}>
                    <button
                      type="button"
                      onClick={() => selectFeature(i)}
                      aria-pressed={isActive}
                      className="group relative grid w-full grid-cols-[42px_1fr] gap-4 py-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange/60"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -top-px h-px overflow-hidden"
                      >
                        {isActive && (
                          <ProgressLine
                            key={`${activeIndex}-${running}`}
                            running={running}
                            duration={AUTOPLAY_MS}
                          />
                        )}
                      </span>

                      <span
                        className={`pt-1 text-xs font-bold transition-colors duration-300 ${
                          isActive
                            ? 'text-orange'
                            : 'text-slate-500 group-hover:text-orange/70'
                        }`}
                      >
                        {feature.number}
                      </span>

                      <span className="block">
                        <span
                          className={`block font-display text-lg font-bold transition-colors duration-300 ${
                            isActive
                              ? 'text-white'
                              : 'text-slate-400 group-hover:text-slate-200'
                          }`}
                        >
                          {feature.title}
                        </span>
                        <span
                          className={`mt-2 block text-sm leading-6 transition-colors duration-300 ${
                            isActive ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {feature.description}
                        </span>
                      </span>
                    </button>
                  </Reveal>
                )
              })}
            </div>

            <Reveal delay={600} className="mt-9">
              <Link
                to="/demo"
                className="group inline-flex items-center gap-2 text-sm font-bold text-white transition hover:text-orange"
              >
                Ver cómo funciona la app
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </Reveal>
          </div>
        </div>

        {/* Mensaje final */}
        <Reveal className="mt-24 border-t border-white/10 pt-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-base leading-7 text-slate-400">
              La app no sustituye el seguimiento personal. Es la herramienta que
              usamos para que todo esté claro, organizado y medible.
            </p>

            <Link
              to="/planes"
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-white px-7 text-sm font-bold text-navy transition hover:bg-slate-100"
            >
              Ver planes
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
