import { useState } from "react"
import Faq from "../components/Faq"
import PageHero from "../components/PageHero"
import Reveal from "../components/ui/Reveal"
import CountUp from "../components/ui/CountUp"
import { EASE_OUT, useInView, usePrefersReducedMotion } from "../hooks/useMotion"

const WHATSAPP = "https://wa.me/34678951544"

const messages = {
  oneToOne: encodeURIComponent(
    "Hola Alberto. He visto el seguimiento 1:1 de Lógica Fit y me gustaría contarte mi caso."
  ),
  selfPaced: encodeURIComponent(
    'Hola Alberto. He visto el plan "A tu ritmo" de Lógica Fit y me gustaría saber si encaja conmigo.'
  ),
  doubt: encodeURIComponent(
    "Hola Alberto. He visto los planes de Lógica Fit y no tengo claro cuál encaja mejor conmigo."
  ),
}

const ONE_TO_ONE_ITEMS = [
  "Entrenamiento personalizado",
  "Pautas de alimentación flexibles",
  "Seguimiento semanal",
  "Ajustes según tu evolución",
  "Contacto directo por WhatsApp",
  "App Lógica Fit",
  "Registro de cargas y progreso",
  "Sincronización con Strava",
]

const SELF_PACED_ITEMS = [
  "Planificación estructurada",
  "Acceso a Lógica Fit",
  "Rutinas organizadas por días",
  "Registro de entrenamientos",
  "Seguimiento de cargas",
  "Sincronización con Strava",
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

function DotItem({ children, muted = false, light = false, delay = 0 }) {
  return (
    <Reveal
      as="li"
      direction="left"
      delay={delay}
      className={`flex items-start gap-3 text-[15px] leading-7 ${
        light ? "text-slate-200" : muted ? "text-slate-400" : "text-slate-700"
      }`}
    >
      <span
        className={`mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full ${
          muted ? "bg-slate-300" : "bg-orange"
        }`}
      />
      <span>{children}</span>
    </Reveal>
  )
}

/* Precio con contador */
function Price({ amount, light = false }) {
  return (
    <div className="mt-9 flex items-end gap-2">
      <span
        className={`font-display text-5xl font-extrabold tracking-[-0.04em] ${
          light ? "text-white" : "text-navy"
        }`}
      >
        <CountUp to={amount} suffix=" €" duration={1200} />
      </span>
      <span className={`pb-1.5 text-sm ${light ? "text-slate-400" : "text-text-secondary"}`}>
        / mes
      </span>
    </div>
  )
}

/* =====================================================
   PLAN FINDER: dos preguntas → recomendación
===================================================== */
const QUESTIONS = [
  {
    id: "review",
    text: "¿Quieres que revise tu progreso y ajuste el plan contigo?",
  },
  {
    id: "autonomy",
    text: "¿Sabes organizar y gestionar tu entrenamiento por tu cuenta?",
  },
]

function getRecommendation({ review, autonomy }) {
  if (review === null || autonomy === null) return null

  if (review) {
    return {
      plan: "1:1",
      anchor: "#plan-1a1",
      message: messages.oneToOne,
      reason:
        "Quieres que alguien revise lo que haces y adapte el plan. Eso es justo el seguimiento personal.",
    }
  }

  if (!autonomy) {
    return {
      plan: "1:1",
      anchor: "#plan-1a1",
      message: messages.oneToOne,
      reason:
        "Si todavía no sabes organizar tu entrenamiento, que lo revise yo te ahorrará tiempo y errores.",
    }
  }

  return {
    plan: "A tu ritmo",
    anchor: "#plan-a-tu-ritmo",
    message: messages.selfPaced,
    reason:
      "Tienes experiencia y no necesitas revisiones semanales. Con una estructura clara te basta.",
  }
}

function ToggleButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-10 min-w-16 rounded-full px-5 text-sm font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange/60 ${
        active
          ? "bg-navy text-white shadow-[0_6px_16px_rgba(15,23,42,0.18)]"
          : "bg-white text-navy ring-1 ring-navy/15 hover:ring-navy/40"
      }`}
    >
      {children}
    </button>
  )
}

function PlanFinder() {
  const [answers, setAnswers] = useState({ review: null, autonomy: null })
  const reduced = usePrefersReducedMotion()
  const result = getRecommendation(answers)

  const answer = (id, value) => setAnswers((prev) => ({ ...prev, [id]: value }))

  return (
    <div className="mt-10 rounded-3xl bg-white p-6 ring-1 ring-navy/10 sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
        Compruébalo en 10 segundos
      </p>

      <div className="mt-6 space-y-6">
        {QUESTIONS.map((q, i) => (
          <div
            key={q.id}
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          >
            <p className="text-[15px] font-semibold leading-6 text-navy">
              <span className="mr-2 text-orange">0{i + 1}</span>
              {q.text}
            </p>
            <div className="flex shrink-0 gap-2">
              <ToggleButton active={answers[q.id] === true} onClick={() => answer(q.id, true)}>
                Sí
              </ToggleButton>
              <ToggleButton active={answers[q.id] === false} onClick={() => answer(q.id, false)}>
                No
              </ToggleButton>
            </div>
          </div>
        ))}
      </div>

      {/* Resultado: se despliega al responder las dos */}
      <div
        className="grid"
        style={{
          gridTemplateRows: result ? "1fr" : "0fr",
          transition: reduced ? "none" : `grid-template-rows 600ms ${EASE_OUT}`,
        }}
        aria-live="polite"
      >
        <div className="overflow-hidden">
          {result && (
            <div className="mt-8 border-t border-navy/10 pt-6">
              <p className="text-sm text-text-secondary">Yo elegiría</p>
              <p className="mt-1 font-display text-3xl font-extrabold tracking-[-0.03em] text-navy">
                {result.plan}
              </p>
              <p className="mt-3 max-w-xl text-[15px] leading-7 text-text-secondary">
                {result.reason}
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={`${WHATSAPP}?text=${result.message}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-orange px-6 text-sm font-bold text-white transition-colors hover:bg-orange-dark"
                >
                  Hablar con Alberto
                  <ArrowIcon />
                </a>
                <a
                  href={result.anchor}
                  className="inline-flex min-h-12 items-center justify-center px-2 text-sm font-bold text-navy transition-colors hover:text-orange"
                >
                  Ver el plan
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* Imagen que se descubre con un zoom al entrar en pantalla */
function RevealImage({ src, alt, className = "" }) {
  const [ref, inView] = useInView({ threshold: 0.25 })
  const reduced = usePrefersReducedMotion()
  const visible = inView || reduced

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading="lazy"
      className={className}
      style={{
        transform: `scale(${visible ? 1 : 1.12})`,
        transition: reduced ? "none" : `transform 1800ms ${EASE_OUT}`,
      }}
    />
  )
}

export default function Planes() {
  return (
    <main className="overflow-x-clip bg-white">
      <PageHero
        image="/brand/alberto-2.jpg"
        imageAlt="Alberto García entrenando"
        eyebrow="MI PLAN"
        title="Una forma sencilla de tomarte en serio"
        accent="tu progreso."
        description="Puedes trabajar directamente conmigo o llevar tu planificación por tu cuenta. Tú decides cuánto acompañamiento necesitas."
        /* MOBILE: prioriza la cabeza y recorta más por abajo */
        mobileObjectPosition="object-[60%_0%]"
        mobileImageHeight="h-[52vh] min-h-[390px]"
        /* DESKTOP */
        objectPosition="sm:object-[68%_25%]"
      >
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
          <span>Sin permanencia</span>
          <span className="text-white/20">•</span>
          <span>App Lógica Fit incluida</span>
          <span className="text-white/20">•</span>
          <span>14 días de garantía</span>
        </div>
      </PageHero>

      {/* Intro */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Reveal as="p" className="text-sm font-semibold text-orange">
                Dos formas de trabajar
              </Reveal>

              <Reveal
                as="h2"
                delay={100}
                className="mt-3 max-w-3xl font-display text-3xl font-extrabold leading-[1.07] tracking-[-0.035em] text-navy sm:text-4xl lg:text-5xl"
              >
                Elige el nivel de seguimiento que necesitas.
              </Reveal>
            </div>

            <Reveal delay={250} className="lg:col-span-4 lg:col-start-9">
              <p className="text-base leading-7 text-text-secondary">
                Si quieres que revise y adapte tu proceso, trabajamos 1:1. Si ya
                eres autónomo entrenando, puedes hacerlo a tu ritmo.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Plan 1:1 */}
      <section id="plan-1a1" className="scroll-mt-24 bg-navy text-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:py-24 lg:px-8 lg:py-28">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
              <Reveal as="p" className="text-sm font-semibold text-orange">
                Seguimiento personal
              </Reveal>

              <Reveal
                as="h2"
                delay={100}
                className="mt-5 font-display text-4xl font-extrabold leading-none tracking-[-0.04em] sm:text-5xl"
              >
                Entrenamiento
                <br />
                1:1
              </Reveal>

              <Price amount={35} light />

              <p className="mt-2 text-sm text-slate-400">Sin permanencia.</p>
            </div>

            <Reveal delay={150} className="lg:col-span-4">
              <p className="text-xl font-medium leading-8 text-white">
                Tú entrenas. Yo me encargo de que el plan siga teniendo sentido.
              </p>

              <p className="mt-5 text-base leading-7 text-slate-300">
                Preparo tu planificación según tu objetivo, experiencia,
                disponibilidad y situación actual. Después revisamos cómo
                respondes y voy adaptando el proceso contigo.
              </p>

              <p className="mt-5 text-base leading-7 text-slate-300">
                No recibes una rutina para desaparecer un mes. Hay seguimiento,
                ajustes y contacto conmigo.
              </p>
            </Reveal>

            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-slate-400">
                Trabajaremos con
              </p>

              <ul className="mt-5 space-y-2">
                {ONE_TO_ONE_ITEMS.map((item, i) => (
                  <DotItem key={item} light delay={i * 70}>
                    {item}
                  </DotItem>
                ))}
              </ul>

              <Reveal delay={300}>
                <a
                  href={`${WHATSAPP}?text=${messages.oneToOne}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-9 inline-flex min-h-12 items-center gap-3 rounded-xl bg-orange px-6 text-sm font-bold text-white transition-colors hover:bg-orange-dark"
                >
                  Quiero trabajar contigo
                  <ArrowIcon />
                </a>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Plan A tu ritmo */}
      <section id="plan-a-tu-ritmo" className="scroll-mt-24 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:py-24 lg:px-8 lg:py-28">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
              <Reveal as="p" className="text-sm font-semibold text-text-secondary">
                Sin seguimiento personal
              </Reveal>

              <Reveal
                as="h2"
                delay={100}
                className="mt-5 font-display text-4xl font-extrabold leading-none tracking-[-0.04em] text-navy sm:text-5xl"
              >
                A tu
                <br />
                ritmo
              </Reveal>

              <Price amount={20} />

              <p className="mt-2 text-sm text-text-secondary">Sin permanencia.</p>
            </div>

            <Reveal delay={150} className="lg:col-span-4">
              <p className="text-xl font-medium leading-8 text-navy">
                Para quien ya sabe entrenar y no necesita que esté pendiente
                cada semana.
              </p>

              <p className="mt-5 text-base leading-7 text-text-secondary">
                Tienes una planificación organizada dentro de Lógica Fit y las
                herramientas necesarias para registrar tu trabajo y seguir tu
                evolución.
              </p>

              <p className="mt-5 text-base leading-7 text-text-secondary">
                Tú llevas el proceso. Yo te doy la estructura.
              </p>
            </Reveal>

            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-text-secondary">Incluye</p>

              <ul className="mt-5 space-y-2">
                {SELF_PACED_ITEMS.map((item, i) => (
                  <DotItem key={item} delay={i * 70}>
                    {item}
                  </DotItem>
                ))}
              </ul>

              <div className="mt-7 border-t border-slate-200 pt-6">
                <p className="text-sm font-semibold text-text-secondary">
                  Ten en cuenta
                </p>

                <ul className="mt-3 space-y-1">
                  <DotItem muted>No hay revisiones semanales conmigo</DotItem>
                  <DotItem muted delay={70}>
                    No incluye ajustes continuos 1:1
                  </DotItem>
                </ul>
              </div>

              <Reveal delay={300}>
                <a
                  href={`${WHATSAPP}?text=${messages.selfPaced}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-9 inline-flex min-h-12 items-center gap-3 rounded-xl border border-navy px-6 text-sm font-bold text-navy transition-colors hover:bg-navy hover:text-white"
                >
                  Elegir A tu ritmo
                  <ArrowIcon />
                </a>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ¿Cuál elegiría yo? + Plan finder */}
      <section className="bg-[#F6F5F2]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Reveal
                as="h2"
                className="font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl"
              >
                ¿Cuál elegiría yo?
              </Reveal>
            </div>

            <div className="lg:col-span-7 lg:col-start-6">
              <Reveal delay={100}>
                <p className="text-lg leading-8 text-text-secondary">
                  Si llevas tiempo estancado, no sabes cómo organizar tu
                  entrenamiento o necesitas que alguien revise lo que haces,
                  elegiría el <strong className="font-semibold text-navy">1:1</strong>.
                </p>

                <p className="mt-5 text-lg leading-8 text-text-secondary">
                  Si ya tienes experiencia, sabes gestionar tu entrenamiento y
                  principalmente buscas una estructura clara,{" "}
                  <strong className="font-semibold text-navy">A tu ritmo</strong>{" "}
                  probablemente sea suficiente.
                </p>
              </Reveal>

              <Reveal delay={200}>
                <PlanFinder />
              </Reveal>

              <Reveal delay={100}>
                <p className="mt-8 text-base leading-7 text-text-secondary">
                  Si no lo tienes claro, cuéntame tu situación y te diré cuál
                  elegiría en tu caso.
                </p>

                <a
                  href={`${WHATSAPP}?text=${messages.doubt}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-6 inline-flex items-center gap-3 text-sm font-bold text-navy transition-colors hover:text-orange"
                >
                  Cuéntame tu caso
                  <ArrowIcon />
                </a>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Garantía */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <Reveal className="grid gap-4 sm:grid-cols-[180px_1fr] sm:items-start">
            <div>
              <p className="font-display text-4xl font-extrabold leading-none tracking-[-0.04em] text-orange">
                <CountUp to={14} duration={1200} />
              </p>
              <p className="mt-1 text-sm font-bold text-navy">días de garantía</p>
            </div>

            <p className="max-w-3xl text-sm leading-6 text-text-secondary">
              Si durante las dos primeras semanas ves que mi forma de trabajar
              no encaja contigo, me lo dices y te devuelvo el importe. Quiero
              que continúes porque el servicio te aporta valor, no porque estés
              atado.
            </p>
          </Reveal>
        </div>
      </section>

      <Faq />

      {/* CTA final */}
      <section className="bg-navy">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-12">
          <div className="relative min-h-[420px] overflow-hidden lg:col-span-5 lg:min-h-[560px]">
            <RevealImage
              src="/brand/alberto-gym.jpg"
              alt="Alberto García, entrenador personal Lógica Fit"
              className="absolute inset-0 h-full w-full object-cover object-[center_25%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/40 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-navy/30" />
          </div>

          <div className="flex items-center px-6 py-20 lg:col-span-7 lg:px-16 lg:py-24">
            <div className="max-w-xl">
              <Reveal
                as="h2"
                className="font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] text-white sm:text-5xl"
              >
                ¿No sabes cuál encaja contigo?
              </Reveal>

              <Reveal delay={150}>
                <p className="mt-6 text-lg leading-8 text-slate-300">
                  Dime cuál es tu objetivo, cuánto tiempo puedes entrenar y en qué
                  punto estás ahora. Te diré qué opción tiene sentido para ti.
                </p>

                <p className="mt-4 text-sm leading-6 text-slate-400">
                  Y si considero que no necesitas seguimiento individual, también
                  te lo diré.
                </p>
              </Reveal>

              <Reveal delay={300}>
                <a
                  href={`${WHATSAPP}?text=${messages.doubt}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-9 inline-flex min-h-12 items-center gap-3 rounded-xl bg-orange px-6 text-sm font-bold text-white transition-colors hover:bg-orange-dark"
                >
                  Hablar con Alberto
                  <ArrowIcon />
                </a>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
