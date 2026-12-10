import { useId, useState } from 'react'
import Reveal from './ui/Reveal'

const WHATSAPP =
  'https://wa.me/34678951544?text=' +
  encodeURIComponent('Hola Alberto. Tengo una duda sobre Lógica Fit.')

const FAQ_ITEMS = [
  {
    q: '¿Funciona de verdad un entrenador online?',
    a: 'Sí. Hablamos por WhatsApp para resolver dudas al momento, te reviso los ejercicios por vídeo y ajusto tu plan cada semana. Tienes acompañamiento real conmigo. No te voy a dar un PDF y olvidarme de ti.',
  },
  {
    q: 'Soy principiante total, ¿es para mí?',
    a: 'Especialmente para ti. La biomecánica y la técnica son muy importantes, tanto para evitar lesiones como para mejorar físicamente. Te enseñaré a hacer los ejercicios sin riesgo y con criterio.',
  },
  {
    q: 'No tengo gimnasio, ¿puedo entrenar en casa?',
    a: 'Sí, aunque no es lo óptimo. Adapto tu plan según las herramientas de las que dispongas. Lo importante es que el plan esté bien hecho y lo sigas.',
  },
  {
    q: '¿Voy a pasar hambre con la dieta?',
    a: 'No. Elaboro dietas con macronutrientes flexibles ajustados a tu vida real: no hay alimentos prohibidos (solo cantidades prohibidas). Si no puedes mantenerla a largo plazo, no sirve de nada.',
  },
  {
    q: '¿Y si no me convence?',
    a: 'Tienes 14 días de garantía. Si no encajamos, te devuelvo cada euro, sin preguntas.',
  },
]

/* Datos estructurados para Google: puede mostrar estas preguntas en los resultados */
const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
}

function FaqItem({ q, a, index, open, onToggle }) {
  const id = useId()
  const panelId = `${id}-panel`
  const buttonId = `${id}-button`

  return (
    <div className="group/item relative border-b border-slate-200">
      {/* Línea naranja que crece a la izquierda cuando está abierta */}
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 w-0.5 bg-orange transition-all duration-500 ease-out"
        style={{ height: open ? '100%' : '0%' }}
      />

      <h3>
        <button
          id={buttonId}
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="group flex w-full items-center gap-5 py-6 pl-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange/50 sm:pl-6"
        >
          <span
            className={`w-6 shrink-0 font-display text-sm font-extrabold tabular-nums transition-colors duration-300 ${
              open ? 'text-orange' : 'text-navy/30 group-hover:text-orange/70'
            }`}
          >
            {String(index + 1).padStart(2, '0')}
          </span>

          <span
            className={`flex-1 font-display text-lg font-bold transition-colors duration-300 sm:text-xl ${
              open ? 'text-orange' : 'text-navy group-hover:text-orange'
            }`}
          >
            {q}
          </span>

          {/* Icono + que gira hasta convertirse en − */}
          <span
            aria-hidden="true"
            className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
              open ? 'rotate-180 bg-orange text-white' : 'bg-surface-soft text-navy group-hover:bg-orange/10'
            }`}
          >
            <span className="absolute h-0.5 w-3.5 rounded-full bg-current" />
            <span
              className={`absolute h-3.5 w-0.5 rounded-full bg-current transition-transform duration-300 ${
                open ? 'scale-y-0' : 'scale-y-100'
              }`}
            />
          </span>
        </button>
      </h3>

      {/* Apertura fluida */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={`grid transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <p className="pb-7 pl-16 pr-6 text-base leading-relaxed text-text-secondary sm:pl-[4.25rem] sm:pr-14">
            {a}
          </p>
        </div>
      </div>
    </div>
  )
}

export default function Faq() {
  // Solo una pregunta abierta a la vez; la primera empieza abierta
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section className="bg-white">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }}
      />

      <div className="mx-auto max-w-7xl px-6 py-20 sm:py-24 lg:px-8 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Columna izquierda: se queda fija en desktop */}
          <div className="lg:sticky lg:top-32 lg:col-span-4">
            <Reveal as="p" className="text-sm font-semibold text-orange">
              Preguntas frecuentes
            </Reveal>

            <Reveal
              as="h2"
              delay={100}
              className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.035em] text-navy sm:text-5xl"
            >
              Te resuelvo las posibles dudas que puedas tener.
            </Reveal>

            <Reveal delay={200} className="mt-8 hidden lg:block">
              <p className="text-sm leading-6 text-text-secondary">¿Tienes otra pregunta?</p>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-2 inline-flex items-center gap-2 text-sm font-bold text-navy transition-colors hover:text-orange"
              >
                Escríbeme por WhatsApp
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </a>
            </Reveal>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <div className="border-t border-slate-200">
              {FAQ_ITEMS.map((item, index) => (
                <Reveal key={item.q} delay={index * 80}>
                  <FaqItem
                    q={item.q}
                    a={item.a}
                    index={index}
                    open={openIndex === index}
                    onToggle={() => setOpenIndex((prev) => (prev === index ? -1 : index))}
                  />
                </Reveal>
              ))}
            </div>

            {/* En móvil, el contacto va debajo de las preguntas */}
            <Reveal className="mt-8 lg:hidden">
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 text-sm font-bold text-navy transition-colors hover:text-orange"
              >
                ¿Otra pregunta? Escríbeme por WhatsApp
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
