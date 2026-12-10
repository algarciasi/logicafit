import { Link } from "react-router-dom"
import PageHero from "../components/PageHero"
import Reveal from "../components/ui/Reveal"
import { EASE_OUT, useInView, usePrefersReducedMotion } from "../hooks/useMotion"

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

/* Número grande en contorno */
function OutlineNumber({ children }) {
  return (
    <span
      className="block font-display text-7xl font-extrabold leading-none tracking-[-0.05em] text-orange lg:text-8xl"
      style={{ WebkitTextStroke: "1.5px currentColor", WebkitTextFillColor: "transparent" }}
    >
      {children}
    </span>
  )
}

/* Lista de resultados que aparece fila a fila */
function ResultList({ items, divider = "slate-200" }) {
  const border = divider === "slate-300" ? "divide-slate-300 border-slate-300" : "divide-slate-200 border-slate-200"
  return (
    <div className={`mt-5 divide-y border-y ${border}`}>
      {items.map((item, i) => (
        <Reveal key={item} direction="left" delay={i * 90} className="flex items-center gap-3 py-4">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-orange" aria-hidden="true" />
          <p className="font-medium text-navy">{item}</p>
        </Reveal>
      ))}
    </div>
  )
}

/* Vista previa: barra de reparto de macros (ilustrativa, sin cifras) */
const MACROS = [
  { label: "Proteínas", share: 30, color: "bg-orange" },
  { label: "Grasas", share: 25, color: "bg-navy" },
  { label: "Hidratos", share: 45, color: "bg-slate-300" },
]

function MacroPreview() {
  const [ref, inView] = useInView({ threshold: 0.6 })
  const reduced = usePrefersReducedMotion()
  const visible = inView || reduced

  return (
    <div ref={ref} aria-hidden="true" className="mb-10">
      <div className="flex h-3 gap-1 overflow-hidden rounded-full">
        {MACROS.map((m, i) => (
          <span
            key={m.label}
            className={`h-full rounded-full ${m.color}`}
            style={{
              flexBasis: visible ? `${m.share}%` : "0%",
              transition: reduced ? "none" : `flex-basis 1100ms ${EASE_OUT} ${i * 150}ms`,
            }}
          />
        ))}
      </div>
      <div className="mt-3 flex gap-5 text-xs font-semibold text-text-secondary">
        {MACROS.map((m) => (
          <span key={m.label} className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${m.color}`} />
            {m.label}
          </span>
        ))}
      </div>
    </div>
  )
}

/* Vista previa: zonas de ritmo como barras que crecen */
const ZONES = [28, 42, 58, 76, 100]

function PacePreview() {
  const [ref, inView] = useInView({ threshold: 0.6 })
  const reduced = usePrefersReducedMotion()
  const visible = inView || reduced

  return (
    <div ref={ref} aria-hidden="true" className="mb-10">
      <div className="flex h-20 items-end gap-2">
        {ZONES.map((height, i) => (
          <span
            key={height}
            className={`flex-1 rounded-t-lg ${i === ZONES.length - 1 ? "bg-orange" : "bg-navy/15"}`}
            style={{
              height: visible ? `${height}%` : "4%",
              transition: reduced ? "none" : `height 900ms ${EASE_OUT} ${i * 110}ms`,
            }}
          />
        ))}
      </div>
      <div className="mt-3 flex justify-between text-xs font-semibold text-text-secondary">
        <span>Suave</span>
        <span>Rápido</span>
      </div>
    </div>
  )
}

/* Bloque de calculadora */
function ToolSection({ number, category, title, description, to, cta, listTitle, items, preview, className, divider }) {
  return (
    <section className={className}>
      <div className="mx-auto max-w-7xl px-6 py-20 sm:py-24 lg:px-8 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <Reveal className="lg:col-span-2">
            <OutlineNumber>{number}</OutlineNumber>
            <p className="mt-4 text-sm text-text-secondary">{category}</p>
          </Reveal>

          <div className="lg:col-span-5">
            <Reveal
              as="h2"
              delay={100}
              className="font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] text-navy sm:text-5xl"
            >
              {title}
            </Reveal>

            <Reveal delay={200}>
              <p className="mt-6 max-w-xl text-lg leading-8 text-text-secondary">{description}</p>

              <Link
                to={to}
                className="group mt-8 inline-flex min-h-12 items-center gap-3 rounded-xl bg-navy px-6 text-sm font-bold text-white transition-colors hover:bg-orange"
              >
                {cta}
                <ArrowIcon />
              </Link>
            </Reveal>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            {preview}
            <p className="text-sm font-semibold text-text-secondary">{listTitle}</p>
            <ResultList items={items} divider={divider} />
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Calculadoras() {
  return (
    <main className="overflow-x-clip bg-white">
      <PageHero
        image="/brand/macros-calc.jpg"
        imageAlt="Alimentos utilizados para planificación nutricional"
        eyebrow="Herramientas gratuitas"
        title="Los números ayudan."
        accent="Entenderlos ayuda más."
        description="Calcula tus necesidades nutricionales o tus ritmos de carrera con herramientas sencillas para tomar mejores decisiones."
        objectPosition="sm:object-[72%_42%]"
      />

      {/* Intro */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Reveal as="p" className="text-sm font-semibold text-orange">
                Calculadoras Lógica Fit
              </Reveal>

              <h2 className="mt-3 max-w-3xl font-display text-3xl font-extrabold leading-[1.07] tracking-[-0.035em] text-navy sm:text-4xl lg:text-5xl">
                <Reveal as="span" className="block" delay={100}>
                  Dos herramientas.
                </Reveal>
                <Reveal as="span" className="block" delay={200}>
                  Dos problemas concretos.
                </Reveal>
              </h2>
            </div>

            <Reveal delay={300} className="lg:col-span-4 lg:col-start-9">
              <p className="text-base leading-7 text-text-secondary">
                No necesitas veinte métricas. Necesitas calcular lo importante
                y entender qué hacer después con el resultado.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <ToolSection
        className="border-b border-slate-200 bg-white"
        number="01"
        category="Nutrición"
        title={
          <>
            Calculadora
            <br />
            de macros
          </>
        }
        description="Estima las calorías que necesitas cada día y obtén una distribución de proteínas, grasas e hidratos adaptada a tu objetivo."
        to="/calculadora"
        cta="Calcular mis macros"
        listTitle="Qué puedes calcular"
        items={["Calorías diarias estimadas", "Proteínas", "Grasas", "Hidratos de carbono"]}
        preview={<MacroPreview />}
      />

      <ToolSection
        className="bg-[#F6F5F2]"
        number="02"
        category="Running"
        title={
          <>
            Calculadora
            <br />
            de ritmo
          </>
        }
        description="Utiliza una marca reciente para estimar tus tiempos de carrera y tener una referencia clara de los ritmos que puedes manejar entrenando."
        to="/calculadora-running"
        cta="Calcular mis ritmos"
        listTitle="Qué puedes obtener"
        items={[
          "Ritmo medio",
          "Predicción de tiempos",
          "Ritmos orientativos de entrenamiento",
          "Referencias para tu próximo objetivo",
        ]}
        preview={<PacePreview />}
        divider="slate-300"
      />

      {/* Aviso */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8">
          <Reveal className="grid gap-5 sm:grid-cols-[200px_1fr]">
            <p className="text-sm font-bold text-navy">Una referencia, no una sentencia</p>

            <p className="max-w-3xl text-sm leading-6 text-text-secondary">
              Los resultados de estas calculadoras son estimaciones y sirven
              como punto de partida. Tu respuesta real al entrenamiento, tu
              alimentación y tu evolución son los datos que terminan marcando
              los ajustes.
            </p>
          </Reveal>
        </div>
      </section>

      {/* CTA final */}
      <section className="relative overflow-hidden bg-navy">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-orange/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-6 py-20 sm:py-24 lg:px-8 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Reveal as="p" className="text-sm font-semibold text-orange">
                ¿Quieres ir un paso más allá?
              </Reveal>

              <h2 className="mt-4 font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] text-white sm:text-5xl">
                <Reveal as="span" className="block" delay={100}>
                  Calcular es fácil.
                </Reveal>
                <Reveal as="span" className="block text-slate-400" delay={220}>
                  Aplicarlo bien es otra cosa.
                </Reveal>
              </h2>
            </div>

            <Reveal delay={300} className="lg:col-span-4 lg:col-start-9">
              <p className="text-base leading-7 text-slate-300">
                Si quieres que esos números formen parte de una planificación
                adaptada a ti, puedo ayudarte a convertirlos en un plan.
              </p>

              <Link
                to="/planes"
                className="group mt-7 inline-flex items-center gap-3 text-sm font-bold text-white transition-colors hover:text-orange"
              >
                Ver cómo trabajo
                <ArrowIcon />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  )
}
