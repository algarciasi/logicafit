import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../ui/Reveal'

// 1. NOTA DEL ENTRENADOR (CoachNote)
export function CoachNote({ title = 'Lo que hago yo', children }) {
  return (
    <Reveal
      as="aside"
      className="not-prose relative my-10 overflow-hidden rounded-2xl bg-navy p-6 sm:p-8"
    >
      {/* Comilla decorativa */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 -top-8 font-display text-[9rem] font-extrabold leading-none text-orange/15"
      >
        “
      </span>

      <div className="relative flex items-center gap-3">
        <img
          src="/brand/alberto-gym.jpg"
          alt=""
          aria-hidden="true"
          className="h-9 w-9 rounded-full object-cover object-top ring-2 ring-orange"
        />
        <p className="text-xs font-bold uppercase tracking-widest text-orange">{title}</p>
      </div>

      <div className="relative mt-4 text-base leading-relaxed text-slate-200 [&_b]:text-white [&_strong]:text-white">
        {children}
      </div>
    </Reveal>
  )
}

// 2. VÍDEO DE EJERCICIO (ExerciseVideo)
export function ExerciseVideo({ videoUrl, poster, caption }) {
  const videoRef = useRef(null)
  const [started, setStarted] = useState(false)

  const play = () => {
    setStarted(true)
    videoRef.current?.play().catch(() => {})
  }

  return (
    <Reveal as="figure" className="not-prose my-10">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-100">
        {videoUrl ? (
          <>
            <video
              ref={videoRef}
              controls={started}
              poster={poster}
              className="h-full w-full object-cover"
              preload="none"
              playsInline
              onPlay={() => setStarted(true)}
            >
              <source src={videoUrl} type="video/mp4" />
              Tu navegador no soporta el formato de vídeo.
            </video>

            {/* Botón de play grande hasta que empieza el vídeo */}
            {!started && (
              <button
                type="button"
                onClick={play}
                aria-label={caption ? `Reproducir vídeo: ${caption}` : 'Reproducir vídeo'}
                className="group absolute inset-0 flex items-center justify-center bg-navy/20 transition hover:bg-navy/30"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-orange text-white shadow-2xl shadow-orange/40 transition-transform duration-300 group-hover:scale-110 sm:h-20 sm:w-20">
                  <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 sm:h-8 sm:w-8" fill="currentColor" aria-hidden="true">
                    <path d="M8 5.5v13a1 1 0 001.5.86l10.5-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z" />
                  </svg>
                </span>
              </button>
            )}
          </>
        ) : (
          <>
            <img
              src={poster}
              alt={caption || 'Imagen del ejercicio'}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <span className="absolute left-4 top-4 rounded-full bg-navy/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm">
              Vídeo próximamente
            </span>
          </>
        )}
      </div>
      {caption && (
        <figcaption className="mt-3 flex gap-2 text-sm leading-6 text-slate-500">
          <span aria-hidden="true" className="mt-2.5 h-px w-4 shrink-0 bg-orange" />
          {caption}
        </figcaption>
      )}
    </Reveal>
  )
}

// 3. TABLA DE RUTINA (RoutineTable)
export function RoutineTable({ headers, rows }) {
  return (
    <Reveal className="not-prose my-10 overflow-hidden rounded-2xl ring-1 ring-slate-200">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-navy text-[11px] font-bold uppercase tracking-wider text-white">
            <tr>
              {headers.map((h, i) => (
                <th key={i} scope="col" className={`px-4 py-3.5 ${i > 0 ? 'text-center' : ''}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {rows.map((row, i) => (
              <tr key={i} className="transition-colors hover:bg-orange/5">
                {row.map((cell, j) => (
                  <td
                    key={j}
                    className={`px-4 py-4 ${
                      j === 0
                        ? 'font-semibold text-navy'
                        : 'text-center font-display font-bold tabular-nums text-orange'
                    }`}
                  >
                    {j === 0 && (
                      <span className="mr-2.5 text-xs font-bold text-slate-300">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    )}
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Reveal>
  )
}

// 4. AUTOR Y CTA (Se usa al final del artículo)
export function ArticleFooter({ articleTitle }) {
  const message = articleTitle
    ? `Hola Alberto. He leído tu artículo "${articleTitle}" y me gustaría contarte mi caso.`
    : 'Hola Alberto. He leído uno de tus artículos y me gustaría contarte mi caso.'

  return (
    <div className="not-prose mt-16 border-t-2 border-navy pt-10">
      {/* Autor */}
      <Reveal className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="relative h-20 w-20 shrink-0">
          <div className="h-full w-full overflow-hidden rounded-full bg-slate-100 ring-4 ring-orange/20">
            <img
              src="/brand/alberto-gym.jpg"
              alt="Alberto, entrenador personal"
              loading="lazy"
              className="h-full w-full object-cover object-top"
            />
          </div>
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-orange">Escrito por</p>
          <p className="mt-1 font-display text-lg font-bold text-navy">Alberto García</p>
          <p className="text-sm font-medium text-slate-500">Entrenador personal · Lógica Fit</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Entreno desde hace más de 20 años y sigo aprendiendo. En Lógica Fit intento explicar entrenamiento y nutrición deportiva sin convertirlo todo en algo más complicado de lo necesario.
          </p>
          <Link
            to="/conoceme"
            className="group mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition-colors hover:text-orange"
          >
            Conóceme
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </Reveal>

      {/* CTA */}
      <Reveal delay={100} className="relative mt-16 overflow-hidden rounded-3xl bg-navy p-8 text-center sm:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-orange/20 blur-3xl"
        />
        <p className="relative font-display text-2xl font-bold text-white sm:text-3xl">
          ¿Necesitas algo adaptado a ti?
        </p>
        <p className="relative mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-300">
          Puedes encontrar miles de rutinas y dietas tanto en reels de gurús como en IAs e internet. El problema normalmente no es encontrar otra rutina o dieta, sino saber cuál encaja contigo y cómo ir ajustándola.
        </p>
        <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={`https://wa.me/34678951544?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-whatsapp/25 transition hover:brightness-95 sm:w-auto"
          >
            Hablar con Alberto
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </a>
          <Link
            to="/planes"
            className="inline-flex w-full items-center justify-center rounded-full border border-white/20 px-8 py-4 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/5 sm:w-auto"
          >
            Ver planes
          </Link>
        </div>
      </Reveal>
    </div>
  )
}
