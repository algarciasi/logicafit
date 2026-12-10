import { Link } from 'react-router-dom'
import LinkCard from '../components/blog/LinkCard'
import Reveal from '../components/ui/Reveal'

// EDITA este array con tus propios enlaces favoritos — estos son solo ejemplos de partida.
const CATEGORIES = [
  {
    title: 'Técnica de ejercicios',
    description: 'Vídeos y guías para aprender la forma correcta de cada movimiento.',
    links: [
      {
        title: 'Biblioteca de ejercicios en español',
        source: 'Ejercicios.com',
        blurb: 'Vídeos organizados por grupo muscular: pierna, espalda, pecho, hombro y más.',
        url: 'https://www.ejercicios.com/biblioteca-de-ejercicios/',
      },
      {
        title: 'Bibliotraining',
        source: 'Bibliotraining',
        blurb: 'Vídeos educativos sobre técnica, series, repeticiones y prevención de lesiones.',
        url: 'https://bibliotraining.com/',
      },
    ],
  },
  {
    title: 'Rutinas recomendadas',
    description: 'Programas estructurados para distintos niveles y objetivos.',
    links: [
      {
        title: 'Nike Training Club',
        source: 'Nike',
        blurb: 'Más de 300 entrenamientos guiados en vídeo, gratis, para todos los niveles.',
        url: 'https://www.nike.com/ntc-app',
      },
    ],
  },
  {
    title: 'Nutrición y Superalimentos',
    description: 'Alimentos con alta densidad nutricional para optimizar tu salud, energía y recuperación.',
    links: [
      {
        title: 'El poder de los superalimentos',
        source: 'Lógica Fit',
        blurb: 'Descubre qué alimentos priorizar en tu día a día para rendir mejor sin complicarte la vida.',
        url: '#', // TODO: Cambia esto por tu enlace real cuando lo tengas
      },
    ],
  },
  {
    title: 'Suplementación Deportiva',
    description: 'Lo que realmente funciona (y lo que no) avalado por la evidencia.',
    links: [
      {
        title: 'Guía independiente de suplementos',
        source: 'Examine.com',
        blurb: 'La enciclopedia más rigurosa sobre creatina, proteína, vitaminas y su eficacia real. (En inglés)',
        url: 'https://examine.com/',
      },
    ],
  },
  {
    title: 'Running',
    description: 'Recursos para empezar o mejorar tu técnica de carrera.',
    links: [],
  },
]

const TOOLS = [
  {
    to: '/calculadora',
    title: 'Calculadora de macros',
    text: 'Calcula tus kcal y arma tu menú',
    icon: (
      <path d="M5 3h10v14H5zM8 6h4M8 10h.01M12 10h.01M8 13h.01M12 13h.01" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  {
    to: '/calculadora-running',
    title: 'Calculadora de ritmo',
    text: 'Predice tus tiempos + guía de 5K gratis',
    icon: (
      <path d="M10 17a7 7 0 100-14 7 7 0 000 14zM10 6v4l2.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
]

export default function Blog() {
  return (
    <div className="bg-white py-16 sm:py-24">
      {/* Cabecera */}
      <div className="mx-auto max-w-4xl px-6">
        <Reveal as="p" className="text-xs font-bold uppercase tracking-[0.24em] text-orange sm:text-sm">
          Blog y Recursos
        </Reveal>
        <Reveal
          as="h1"
          delay={100}
          className="mt-4 max-w-2xl font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] text-navy sm:text-5xl"
        >
          Recursos que de verdad recomiendo
        </Reveal>
        <Reveal as="p" delay={200} className="mt-5 max-w-xl text-base leading-7 text-text-secondary">
          Nada de contenido genérico. Solo enlaces a rutinas, técnica, nutrición y recursos que uso o recomiendo a mis clientes.
        </Reveal>

        {/* Herramientas propias */}
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {TOOLS.map((tool, i) => (
            <Reveal key={tool.to} delay={250 + i * 100}>
              <Link
                to={tool.to}
                className="group flex items-center gap-4 rounded-2xl bg-navy p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-navy/20"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange text-white">
                  <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" aria-hidden="true">
                    {tool.icon}
                  </svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-sm font-bold text-white">{tool.title}</span>
                  <span className="mt-0.5 block text-xs text-slate-400">{tool.text}</span>
                </span>
                <span aria-hidden="true" className="text-white transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Categorías */}
      <div className="mx-auto mt-20 max-w-4xl px-6">
        {CATEGORIES.map((cat, index) => (
          <section key={cat.title} className="grid gap-6 border-t border-slate-200 py-12 sm:grid-cols-[72px_1fr]">
            <Reveal as="span" className="font-display text-sm font-extrabold text-orange">
              {String(index + 1).padStart(2, '0')}
            </Reveal>

            <div>
              <Reveal>
                <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em] text-navy">{cat.title}</h2>
                <p className="mt-2 text-sm leading-6 text-text-secondary">{cat.description}</p>
              </Reveal>

              {cat.links.length > 0 ? (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {cat.links.map((link, i) => (
                    <Reveal key={link.url + link.title} delay={100 + i * 100}>
                      <LinkCard {...link} />
                    </Reveal>
                  ))}
                </div>
              ) : (
                <Reveal
                  as="p"
                  delay={100}
                  className="mt-6 flex items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-sm text-slate-400"
                >
                  Próximamente iré añadiendo recursos aquí.
                </Reveal>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
