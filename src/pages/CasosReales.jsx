import Reveal from "../components/ui/Reveal";
import RevealImage from "../components/ui/RevealImage";
import BeforeAfter from "../components/ui/BeforeAfter";

// ==========================================
// 1. DATOS DE GOOGLE
// ==========================================
const googleStats = {
  average: "5,0",
  totalReviews: 1,
  profileUrl: "https://share.google/fS5hmzOGLKacNEOm6",
};

const googleReviews = [
  {
    id: 1,
    name: "Miguel Angel",
    rating: 5,
    text: '"Más que un entrenador, un gran motivador. Empecé desde cero, con mucha inseguridad, y Alberto me hizo sentir cómodo desde el minuto uno. Tiene muchísima paciencia, te explica el porqué de cada ejercicio y los resultados se notan rapidísimo. El mejor dinero invertido en salud. ¡Gracias!"',
    date: "Agosto 2026",
    url: "https://share.google/948pc6VOf5elULBtV",
  },
];

// Array con las fotos (carrusel del hero)
const fotosCambios = [
  "cambio1a.jpg",
  "cambio1b.jpg",
  "cambio2a.jpg",
  "cambio2b.jpg",
  "cambio3a.jpg",
  "cambio3b.jpg",
];

// Parejas para el comparador: "a" = antes, "b" = después
const casos = [
  { id: 1, before: "/brand/cambio1a.jpg", after: "/brand/cambio1b.jpg" },
  { id: 2, before: "/brand/cambio2a.jpg", after: "/brand/cambio2b.jpg" },
  { id: 3, before: "/brand/cambio3a.jpg", after: "/brand/cambio3b.jpg" },
];

function GoogleIcon({ className = "h-6 w-6" }) {
  return (
    <svg className={`shrink-0 ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

/* Estrellas que se encienden una a una */
function Stars({ count = 5, className = "h-4 w-4" }) {
  return (
    <div className="flex text-yellow-400" aria-label={`${count} de 5 estrellas`} role="img">
      {[...Array(count)].map((_, i) => (
        <Reveal key={i} as="span" direction="none" delay={200 + i * 110} duration={500}>
          <svg className={`fill-current ${className}`} viewBox="0 0 20 20" aria-hidden="true">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </Reveal>
      ))}
    </div>
  );
}

export default function CasosReales() {
  return (
    <div className="overflow-hidden bg-surface">
      {/* 1. HERO INVERTIDO: CARRUSEL ARRIBA, TEXTO ABAJO */}
      <section className="relative flex w-full flex-col items-center border-b-[12px] border-orange bg-navy pb-24 pt-32">
        {/* A. EL CARRUSEL (se pausa al pasar el ratón) */}
        <div className="group relative mb-16 w-full animate-fade-in-up">
          <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-16 bg-gradient-to-r from-navy to-transparent sm:w-40" />
          <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-16 bg-gradient-to-l from-navy to-transparent sm:w-40" />

          <div className="flex w-full overflow-hidden">
            <div className="flex w-max animate-marquee items-center gap-4 px-4 group-hover:[animation-play-state:paused] motion-reduce:animate-none sm:gap-6">
              {[...fotosCambios, ...fotosCambios].map((foto, idx) => (
                <div
                  key={idx}
                  className="aspect-[4/5] w-[240px] shrink-0 overflow-hidden rounded-[2rem] border border-white/10 bg-slate-800 shadow-[0_20px_40px_rgba(0,0,0,0.5)] transition-transform duration-500 hover:-translate-y-2 sm:w-[320px]"
                >
                  <img
                    src={`/brand/${foto}`}
                    alt={idx < fotosCambios.length ? `Caso real de cliente ${idx + 1}` : ""}
                    aria-hidden={idx >= fotosCambios.length}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* B. TEXTO DEL HERO */}
        <div className="relative z-20 mx-auto max-w-4xl px-6 text-center">
          <Reveal as="p" className="mb-6 text-sm font-bold uppercase tracking-[0.2em] text-orange">
            Resultados Reales
          </Reveal>
          <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
            <Reveal as="span" className="block" delay={150}>
              Menos ruido.
            </Reveal>
            <Reveal as="span" className="brand-gradient-text block" delay={280}>
              Más progreso.
            </Reveal>
          </h1>
          <Reveal
            as="p"
            delay={420}
            className="mx-auto mt-8 max-w-2xl text-lg font-medium leading-relaxed text-slate-300 sm:text-xl"
          >
            No vendo transformaciones mágicas de 30 días porque no son reales.
            Esto es entrenamiento, constancia y un plan lógico adaptado a tu día
            a día.
          </Reveal>
        </div>
      </section>

      {/* 2. ANTES Y DESPUÉS (comparador) */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-24 sm:py-28 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Reveal as="p" className="text-xs font-bold uppercase tracking-[0.24em] text-orange sm:text-sm">
                Antes y después
              </Reveal>
              <Reveal
                as="h2"
                delay={100}
                className="mt-4 font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] text-navy sm:text-5xl"
              >
                Desliza para comparar.
              </Reveal>
            </div>
            <Reveal delay={200} className="lg:col-span-4 lg:col-start-9">
              <p className="text-base leading-7 text-text-secondary">
                Arrastra la línea de cada foto para ver el cambio de cada caso.
              </p>
            </Reveal>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {casos.map((caso, i) => (
              <Reveal key={caso.id} delay={i * 140}>
                <BeforeAfter before={caso.before} after={caso.after} alt={`Caso real ${caso.id}`} />
                <p className="mt-4 text-sm font-semibold text-navy">
                  <span className="mr-2 text-orange">0{caso.id}</span>
                  Caso real
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. RESEÑAS DE GOOGLE */}
      <section className="mx-auto mt-24 max-w-7xl px-6 pb-24 sm:pb-32 lg:px-8">
        <Reveal className="mb-16 flex flex-col items-center justify-center gap-4">
          <p className="text-center text-sm font-bold uppercase tracking-[0.2em] text-navy">
            Opiniones de clientes
          </p>
          <div className="flex items-center gap-4 rounded-full border border-slate-100 bg-surface-soft px-6 py-4 shadow-sm">
            <GoogleIcon />
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold text-navy">{googleStats.average}</span>
              <Stars />
            </div>
          </div>
          <a
            href={googleStats.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 border-b border-transparent pb-0.5 text-sm font-bold text-text-secondary transition-colors hover:border-navy hover:text-navy"
          >
            {googleStats.totalReviews === 1
              ? "Leer la reseña en Google →"
              : `Leer las ${googleStats.totalReviews} reseñas en Google →`}
          </a>
        </Reveal>

        {googleReviews.length > 0 && (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {googleReviews.map((review, i) => (
              <Reveal
                key={review.id}
                delay={i * 120}
                className="relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-slate-100 bg-surface-soft p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                {/* Comilla decorativa */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2 -top-6 font-display text-[9rem] font-extrabold leading-none text-orange/10"
                >
                  “
                </span>

                <div className="relative">
                  <div className="mb-6 flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-slate-100 bg-white font-display text-lg font-bold text-navy shadow-sm">
                      {review.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-display font-bold text-navy">{review.name}</p>
                      <p className="text-xs font-medium text-text-secondary">{review.date}</p>
                    </div>
                  </div>
                  <Stars count={review.rating} className="h-3.5 w-3.5" />
                  <p className="mt-4 text-base font-medium italic leading-relaxed text-navy/80">
                    {review.text}
                  </p>
                </div>

                <a
                  href={review.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative mt-6 inline-flex items-center gap-2 text-xs font-bold text-text-secondary transition-colors hover:text-navy"
                >
                  <GoogleIcon className="h-4 w-4" />
                  Ver en Google
                </a>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* 4. CTA FINAL */}
      <section className="bg-navy">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-12">
          <div className="relative min-h-[420px] overflow-hidden lg:col-span-5 lg:min-h-[560px]">
            <RevealImage
              src="/brand/alberto-gym.jpg"
              alt="Alberto García, entrenador personal Lógica Fit"
              className="absolute inset-0 h-full w-full object-cover object-[center_25%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/45 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-navy/35" />
          </div>

          <div className="flex items-center px-6 py-20 sm:px-10 lg:col-span-7 lg:px-16 lg:py-24">
            <div className="max-w-xl">
              <Reveal as="p" className="text-sm font-semibold text-orange">
                Tu caso puede ser el siguiente
              </Reveal>

              <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] text-white sm:text-5xl">
                <Reveal as="span" className="block" delay={100}>
                  Los resultados empiezan
                </Reveal>
                <Reveal as="span" className="block" delay={200}>
                  por hacer las cosas bien.
                </Reveal>
              </h2>

              <Reveal delay={300}>
                <p className="mt-6 text-lg leading-8 text-slate-300">
                  Si has llegado hasta aquí, probablemente ya sabes qué quieres
                  cambiar. Cuéntame dónde estás ahora, qué quieres conseguir y
                  veremos si puedo ayudarte a llegar hasta allí.
                </p>

                <p className="mt-4 text-sm leading-6 text-slate-400">
                  Te responderé yo personalmente y te diré con total sinceridad
                  qué opción tendría sentido en tu caso.
                </p>

                <a
                  href="https://wa.me/34678951544?text=Hola!%20He%20visto%20los%20casos%20reales%20de%20L%C3%B3gica%20Fit%20y%20me%20gustar%C3%ADa%20contarte%20mi%20caso"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-9 inline-flex min-h-12 items-center gap-3 rounded-xl bg-orange px-6 text-sm font-bold text-white transition-colors hover:bg-orange-dark"
                >
                  Contarte mi caso
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  >
                    <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
