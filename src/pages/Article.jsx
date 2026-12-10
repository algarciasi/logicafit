import { useEffect, useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { articles } from '../content/articles'
import { ArticleFooter } from '../components/blog/ArticleBlocks'
import ReadingProgress from '../components/ui/ReadingProgress'
import RevealImage from '../components/ui/RevealImage'
import Reveal from '../components/ui/Reveal'

/* Botón compartir: menú nativo en móvil, copiar enlace en escritorio */
function ShareButton({ title }) {
  const [copied, setCopied] = useState(false)

  const share = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
      } catch {
        // el usuario canceló
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // sin portapapeles disponible
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-navy transition-colors hover:border-navy"
    >
      <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
        {copied ? (
          <path d="M4 10.5l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M10 3v10M6 7l4-4 4 4M4 12v4h12v-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
      <span aria-live="polite">{copied ? 'Enlace copiado' : 'Compartir'}</span>
    </button>
  )
}

export default function Article() {
  const { slug } = useParams()
  const article = articles.find(a => a.slug === slug)

  // Al pasar de un artículo a otro, empieza arriba
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [slug])

  if (!article || article.date === 'Borrador') {
    return <Navigate to="/aprende" replace />
  }

  // Sigue leyendo: primero de la misma categoría, luego el resto
  const published = articles.filter(a => a.date !== 'Borrador' && a.slug !== article.slug)
  const related = [
    ...published.filter(a => a.category === article.category),
    ...published.filter(a => a.category !== article.category),
  ].slice(0, 2)

  return (
    <article className="bg-white pb-24">
      <ReadingProgress />

      {/* HEADER EDITORIAL */}
      <header className="mx-auto max-w-[700px] px-6 pt-16 sm:pt-24">
        <Reveal as="div" className="mb-10">
          <Link
            to="/aprende"
            className="group inline-flex items-center gap-2 text-xs font-bold text-text-secondary transition-colors hover:text-navy"
          >
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
            Volver a Aprende
          </Link>
        </Reveal>

        <div className="text-center">
          <Reveal as="div">
            <Link to="/aprende" className="text-xs font-bold uppercase tracking-widest text-orange hover:underline">
              {article.category}
            </Link>
          </Reveal>
          <Reveal
            as="h1"
            delay={100}
            className="mt-6 font-display text-3xl font-extrabold leading-[1.15] text-navy sm:text-4xl md:text-5xl"
          >
            {article.title}
          </Reveal>
          <Reveal delay={200} className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
            <p className="text-sm font-medium text-slate-500">
              {article.date} <span className="mx-2">·</span> {article.readingTime} lectura
            </p>
            <ShareButton title={article.title} />
          </Reveal>
        </div>
      </header>

      {/* IMAGEN PRINCIPAL */}
      <Reveal delay={250} className="mx-auto mt-12 max-w-5xl px-6">
        <div className="aspect-video w-full overflow-hidden rounded-sm bg-slate-100">
          <RevealImage
            src={article.image}
            alt={article.title}
            loading="eager"
            className="h-full w-full object-cover"
          />
        </div>
      </Reveal>

      {/* CONTENIDO (Estilos aplicados a toda la etiqueta prose) */}
      <div className="mx-auto mt-12 max-w-[700px] px-6">
        <div className="prose prose-lg prose-slate max-w-none text-slate-700 prose-a:text-orange prose-a:underline-offset-4 prose-headings:font-display prose-headings:text-navy">
          {/* Aquí se inyecta todo el JSX que escribimos en articles.jsx */}
          {article.content}
        </div>

        {/* FOOTER DEL ARTÍCULO (Autor + CTA) */}
        <ArticleFooter articleTitle={article.title} />
      </div>

      {/* SIGUE LEYENDO */}
      {related.length > 0 && (
        <section className="mx-auto mt-24 max-w-5xl border-t border-slate-200 px-6 pt-16">
          <Reveal as="p" className="text-sm font-semibold text-orange">
            Sigue leyendo
          </Reveal>

          <div className="mt-8 grid gap-10 sm:grid-cols-2">
            {related.map((item, i) => (
              <Reveal key={item.slug} delay={i * 120}>
                <Link to={`/aprende/${item.slug}`} className="group block">
                  <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="mt-5 flex items-center gap-2 text-xs font-medium text-text-secondary">
                    <span>{item.category}</span>
                    <span className="text-slate-300">/</span>
                    <span>{item.readingTime}</span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-bold leading-snug text-navy transition-colors group-hover:text-orange">
                    {item.title}
                  </h3>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
