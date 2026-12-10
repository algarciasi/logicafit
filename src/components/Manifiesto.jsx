import Reveal from './ui/Reveal'
import ScrollWords from './ui/ScrollWords'
import { EASE_OUT, useInView, usePrefersReducedMotion } from '../hooks/useMotion'

const PRINCIPLES = [
  {
    number: '01',
    title: 'Personalizado',
    description: 'El plan parte de tu situación, no de una plantilla.',
  },
  {
    number: '02',
    title: 'Medible',
    description: 'Registramos lo que haces para saber qué funciona.',
  },
  {
    number: '03',
    title: 'Ajustable',
    description: 'El entrenamiento evoluciona contigo.',
  },
]

/* Línea naranja que se dibuja de izquierda a derecha */
function GrowLine() {
  const [ref, inView] = useInView({ threshold: 0.5 })
  const reduced = usePrefersReducedMotion()
  const visible = inView || reduced

  return (
    <div ref={ref} aria-hidden="true" className="relative h-px w-full bg-navy/10">
      <div
        className="absolute inset-y-0 left-0 bg-orange"
        style={{
          width: visible ? '100%' : '0%',
          transition: reduced ? 'none' : `width 1400ms ${EASE_OUT} 200ms`,
        }}
      />
    </div>
  )
}

export default function Manifesto() {
  return (
    // id="metodo": destino del enlace "Método" del menú
    <section id="metodo" className="scroll-mt-16 bg-[#F7F7F5] py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-20">
          {/* Columna izquierda: se queda fija mientras lees la derecha */}
          <div className="lg:sticky lg:top-32 lg:col-span-5">
            <Reveal
              as="p"
              className="mb-5 text-xs font-bold uppercase tracking-[0.24em] text-orange sm:text-sm"
            >
              El método Lógica Fit
            </Reveal>

            <h2 className="font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] text-navy sm:text-5xl lg:text-6xl">
              <Reveal as="span" className="block" delay={100}>
                No necesitas
              </Reveal>
              <Reveal as="span" className="block" delay={200}>
                entrenar más.
              </Reveal>
              <Reveal as="span" className="block text-orange" delay={320}>
                Necesitas hacerlo mejor.
              </Reveal>
            </h2>
          </div>

          {/* Columna derecha */}
          <div className="flex flex-col justify-center lg:col-span-6 lg:col-start-7">
            <ScrollWords
              text="Lógica Fit no consiste en darte una rutina y esperar que funcione."
              className="text-2xl font-semibold leading-snug tracking-[-0.01em] text-navy sm:text-3xl"
            />

            <Reveal
              as="p"
              className="mt-8 max-w-2xl text-base leading-8 text-text-secondary sm:text-lg"
            >
              Primero entiendo tu objetivo, tu experiencia, tu disponibilidad y
              cómo es realmente tu día a día. A partir de ahí construyo un plan
              de entrenamiento y nutrición que puedas seguir, medir y mejorar.
            </Reveal>

            <Reveal
              as="p"
              delay={120}
              className="mt-5 max-w-2xl text-base leading-8 text-text-secondary sm:text-lg"
            >
              Y cuando algo cambia, el plan también cambia. Porque una
              programación solo tiene sentido si sigue funcionando para ti.
            </Reveal>

            {/* Principios */}
            <div className="mt-10">
              <GrowLine />

              <div className="grid gap-7 pt-9 sm:grid-cols-3">
                {PRINCIPLES.map((item, i) => (
                  <Reveal key={item.number} delay={250 + i * 140}>
                    <span className="font-display text-sm font-extrabold text-orange">
                      {item.number}
                    </span>
                    <h3 className="mt-3 font-display text-lg font-bold text-navy">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-text-secondary">
                      {item.description}
                    </p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
