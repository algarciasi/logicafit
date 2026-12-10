import { useLayoutEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { articles } from "../content/articles"
import PageHero from "../components/PageHero"
import Reveal from "../components/ui/Reveal"

const CATEGORIES = [
  "Todos",
  "Musculación",
  "Ejercicios",
  "Nutrición",
  "Running",
  "Experiencia",
]

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
      aria-hidden="true"
    >
      <path
        d="M3 10h13M11 5l5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function Aprende() {
  const [activeCategory, setActiveCategory] = useState("Todos")
  const tabRefs = useRef({})
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false })

  const publishedArticles = useMemo(
    () => articles.filter((article) => article.date !== "Borrador"),
    [],
  )

  // Nº de artículos por categoría (para el contador de cada pestaña)
  const counts = useMemo(() => {
    const result = { Todos: publishedArticles.length }
    publishedArticles.forEach((a) => {
      result[a.category] = (result[a.category] || 0) + 1
    })
    return result
  }, [publishedArticles])

  const filteredArticles = useMemo(() => {
    if (activeCategory === "Todos") return publishedArticles

    return publishedArticles.filter(
      (article) => article.category === activeCategory,
    )
  }, [activeCategory, publishedArticles])

  const featured =
    filteredArticles.find((article) => article.featured) || null

  const rest = filteredArticles.filter(
    (article) => article.slug !== featured?.slug,
  )

  // Subrayado naranja que se desliza hasta la categoría activa
  useLayoutEffect(() => {
    const update = () => {
      const el = tabRefs.current[activeCategory]
      if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth, ready: true })
    }
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [activeCategory])

  const selectCategory = (category) => {
    setActiveCategory(category)
    tabRefs.current[category]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    })
  }

  return (
    <main className="overflow-x-clip bg-white">
      <PageHero
        image="/brand/estudiando2.jpg"
        imageAlt="Alberto García estudiando y preparando contenido de Lógica Fit"
        eyebrow="Aprende"
        title="Entrenar bien no debería ser"
        accent="complicado."
        description="Entrenamiento, musculación, nutrición y running explicados sin complicarlos más de la cuenta."
        secondary="Lo que he aprendido entrenando, estudiando y equivocándome durante más de dos décadas."
        objectPosition="sm:object-[75%_25%]"
      />

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 pt-16 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Reveal as="p" className="text-sm font-semibold text-orange">
                Biblioteca Lógica Fit
              </Reveal>

              <h2 className="mt-3 max-w-3xl font-display text-3xl font-extrabold leading-[1.07] tracking-[-0.035em] text-navy sm:text-4xl lg:text-5xl">
                <Reveal as="span" className="block" delay={100}>
                  Menos teoría de Internet.
                </Reveal>
                <Reveal as="span" className="block text-navy/40" delay={200}>
                  Más cosas que puedes aplicar.
                </Reveal>
              </h2>
            </div>

            <Reveal delay={300} className="lg:col-span-4 lg:col-start-9">
              <p className="text-base leading-7 text-text-secondary">
                Artículos pensados para entender mejor lo que haces cuando
                entrenas y por qué lo haces.
              </p>
            </Reveal>
          </div>

          {/* Pestañas de categoría con subrayado deslizante */}
          <div className="relative mt-14 flex overflow-x-auto border-b border-slate-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((category) => {
              const active = activeCategory === category
              const count = counts[category] || 0

              return (
                <button
                  key={category}
                  ref={(el) => {
                    tabRefs.current[category] = el
                  }}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectCategory(category)}
                  className={`relative mr-8 flex shrink-0 items-start gap-1.5 pb-4 text-sm font-semibold transition-colors ${
                    active ? "text-navy" : "text-slate-400 hover:text-navy"
                  }`}
                >
                  {category}
                  <span
                    className={`text-[10px] font-bold tabular-nums transition-colors ${
                      active ? "text-orange" : "text-slate-300"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              )
            })}

            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 h-0.5 bg-orange transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{
                left: indicator.left,
                width: indicator.width,
                opacity: indicator.ready ? 1 : 0,
              }}
            />
          </div>
        </div>
      </section>

      {featured && (
        <section key={`featured-${activeCategory}`} className="bg-white">
          <div className="mx-auto max-w-7xl px-6 py-20 sm:py-24 lg:px-8 lg:py-28">
            <Link
              to={`/aprende/${featured.slug}`}
              className="group grid gap-10 lg:grid-cols-12 lg:items-center"
            >
              <Reveal className="relative overflow-hidden bg-slate-100 lg:col-span-7">
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={featured.image}
                    alt={featured.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-navy backdrop-blur">
                  Destacado
                </span>
              </Reveal>

              <Reveal delay={150} className="lg:col-span-4 lg:col-start-9">
                <p className="text-sm font-semibold text-orange">
                  Lectura recomendada
                </p>

                <div className="mt-5 flex items-center gap-2 text-xs font-medium text-text-secondary">
                  <span>{featured.category}</span>
                  <span className="text-slate-300">/</span>
                  <span>{featured.readingTime}</span>
                </div>

                <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-navy transition-colors group-hover:text-orange sm:text-4xl">
                  {featured.title}
                </h2>

                <p className="mt-5 text-base leading-7 text-text-secondary">
                  {featured.description}
                </p>

                <span className="mt-7 inline-flex items-center gap-3 text-sm font-bold text-navy transition-colors group-hover:text-orange">
                  Leer artículo
                  <ArrowIcon />
                </span>
              </Reveal>
            </Link>
          </div>
        </section>
      )}

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:py-24 lg:px-8 lg:py-28">
          <div className="mb-12 flex items-end justify-between gap-6">
            <div>
              <p className="text-sm font-semibold text-orange">
                {activeCategory === "Todos"
                  ? "Últimos artículos"
                  : activeCategory}
              </p>

              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em] text-navy">
                Para seguir aprendiendo
              </h2>
            </div>

            {rest.length > 0 && (
              <p className="hidden text-sm text-text-secondary sm:block">
                {rest.length} {rest.length === 1 ? "artículo" : "artículos"}
              </p>
            )}
          </div>

          {!featured && rest.length === 0 && (
            <Reveal className="border-y border-slate-200 py-16">
              <p className="max-w-xl text-lg text-text-secondary">
                Todavía no he publicado contenido en esta categoría.
              </p>

              <button
                type="button"
                onClick={() => selectCategory("Todos")}
                className="group mt-5 inline-flex items-center gap-3 text-sm font-bold text-navy transition-colors hover:text-orange"
              >
                Ver todos los artículos
                <ArrowIcon />
              </button>
            </Reveal>
          )}

          {rest.length > 0 && (
            // key: al cambiar de categoría las tarjetas vuelven a entrar escalonadas
            <div
              key={activeCategory}
              className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10"
            >
              {rest.map((article, i) => (
                <Reveal key={article.slug} delay={(i % 3) * 110}>
                  <Link to={`/aprende/${article.slug}`} className="group block">
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                      <img
                        src={article.image}
                        alt={article.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                      <div className="absolute inset-0 bg-navy/0 transition-colors duration-500 group-hover:bg-navy/10" />
                    </div>

                    <div className="mt-5 flex items-center gap-2 text-xs font-medium text-text-secondary">
                      <span>{article.category}</span>
                      <span className="text-slate-300">/</span>
                      <span>{article.readingTime}</span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-bold leading-snug tracking-[-0.015em] text-navy transition-colors group-hover:text-orange sm:text-2xl">
                      {article.title}
                    </h3>

                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-text-secondary">
                      {article.description}
                    </p>

                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-navy opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:text-orange group-hover:opacity-100">
                      Leer
                      <ArrowIcon />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-[#F6F5F2]">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:py-24 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Reveal as="p" className="text-sm font-semibold text-orange">
                Del conocimiento a la práctica
              </Reveal>

              <h2 className="mt-4 font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] text-navy sm:text-5xl">
                <Reveal as="span" className="block" delay={100}>
                  Leer ayuda.
                </Reveal>
                <Reveal as="span" className="block" delay={200}>
                  Hacerlo bien marca
                </Reveal>
                <Reveal as="span" className="block text-orange" delay={300}>
                  la diferencia.
                </Reveal>
              </h2>
            </div>

            <Reveal delay={350} className="lg:col-span-4 lg:col-start-9">
              <p className="text-base leading-7 text-text-secondary">
                Si quieres aplicar todo esto dentro de una planificación
                adaptada a ti, puedes ver cómo trabajo y elegir el nivel de
                seguimiento que necesitas.
              </p>

              <Link
                to="/planes"
                className="group mt-7 inline-flex items-center gap-3 text-sm font-bold text-navy transition-colors hover:text-orange"
              >
                Ver planes
                <ArrowIcon />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  )
}
