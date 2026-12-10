import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'

const LINKS = [
  { to: '/planes', label: 'Planes', text: 'Cómo trabajamos juntos' },
  { to: '/calculadoras', label: 'Calculadoras', text: 'Macros y ritmo de carrera' },
  { to: '/aprende', label: 'Aprende', text: 'Artículos sin humo' },
]

/* Página 404: antes una dirección mal escrita dejaba la página en blanco */
export default function NotFound() {
  const { pathname } = useLocation()

  useEffect(() => {
    const previous = document.title
    document.title = 'Página no encontrada — Lógica Fit'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <main className="relative flex min-h-[80vh] items-center overflow-hidden bg-surface-soft px-6 pb-16 pt-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange/15 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-xl text-center">
        <p
          aria-hidden="true"
          className="brand-gradient-text animate-fade-in-up font-display text-[7rem] font-extrabold leading-none tracking-tighter sm:text-[9rem]"
        >
          404
        </p>
        <h1 className="mt-2 animate-fade-in-up font-display text-2xl font-extrabold text-navy [animation-delay:100ms] sm:text-3xl">
          Esta página no existe
        </h1>
        <p className="mx-auto mt-3 max-w-sm animate-fade-in-up text-sm text-text-secondary [animation-delay:200ms]">
          La dirección <span className="break-all font-semibold text-navy">{pathname}</span> no lleva a
          ningún sitio. Puede que el enlace esté mal escrito o que la página ya no exista.
        </p>

        <Link
          to="/"
          className="brand-button mt-8 inline-flex animate-fade-in-up items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold [animation-delay:300ms]"
        >
          Volver al inicio
        </Link>

        <div className="mt-12 grid animate-fade-in-up gap-3 text-left [animation-delay:400ms] sm:grid-cols-3">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <p className="flex items-center justify-between font-display text-sm font-extrabold text-navy">
                {l.label}
                <span aria-hidden="true" className="text-orange transition-transform group-hover:translate-x-1">
                  →
                </span>
              </p>
              <p className="mt-1 text-xs text-text-secondary">{l.text}</p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
