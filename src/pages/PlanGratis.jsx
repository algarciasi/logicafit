import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../components/ui/Reveal'
import { FREE_PLANS, SAFETY_NOTE } from '../lib/freePlanContent'
import { calcMacros } from '../lib/macros'
import { generateFreePlan } from '../lib/generateFreePlan'
import { getPublicDownloadCount, registerFreePlanDownload } from '../lib/freePlanDownloads'
import CountUp from '../components/ui/CountUp'

const ACTIVITY = [
  { value: 'ligero', label: 'Poco activo', hint: 'Trabajo sentado, pocos pasos' },
  { value: 'moderado', label: 'Activo', hint: 'Me muevo bastante en el día' },
  { value: 'intenso', label: 'Muy activo', hint: 'Trabajo físico o muchos pasos' },
]

const FIELD =
  'h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-navy outline-none placeholder:font-medium placeholder:text-slate-300 focus:border-orange focus:ring-1 focus:ring-orange'

const num = (v) => Number(String(v).replace(',', '.'))

// El contador público solo se enseña cuando ya impresiona un poco
const MIN_COUNT_TO_SHOW = 25

function GiftIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7m0 0H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7zm0 0h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
    </svg>
  )
}

/* Pila de "páginas" del PDF flotando: enseña lo que te llevas */
function PdfMockup() {
  return (
    <div className="relative mx-auto h-[360px] w-full max-w-[340px] sm:h-[400px]" aria-hidden="true">
      {/* Rutina (detrás) */}
      <div className="animate-float-slower absolute left-0 top-4 w-[78%] rotate-[-8deg] rounded-2xl bg-white p-4 shadow-2xl">
        <div className="h-2 w-20 rounded-full bg-navy" />
        <p className="mt-3 font-display text-sm font-extrabold text-navy">Rutina · 8 semanas</p>
        {['Press banca', 'Remo con barra', 'Sentadilla', 'Peso muerto rumano', 'Press militar'].map((e, i) => (
          <div key={e} className={`mt-2 flex items-center justify-between rounded-md px-2 py-1.5 ${i % 2 ? '' : 'bg-slate-100'}`}>
            <span className="text-[10px] font-bold text-navy">{e}</span>
            <span className="text-[10px] font-bold text-slate-400">3 × 8-10</span>
          </div>
        ))}
      </div>

      {/* Macros (en medio) */}
      <div className="animate-float-slow absolute right-0 top-24 w-[70%] rotate-[6deg] rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-orange/30">
        <p className="text-[9px] font-extrabold uppercase tracking-widest text-orange-dark">Tus números</p>
        <p className="mt-1 font-display text-3xl font-extrabold text-navy">
          2.450 <span className="text-sm text-orange">kcal</span>
        </p>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {[
            ['Prot', '150 g'],
            ['Carb', '290 g'],
            ['Grasa', '70 g'],
          ].map(([l, v]) => (
            <div key={l} className="rounded-lg bg-slate-100 px-1.5 py-1.5 text-center">
              <p className="text-[8px] font-bold uppercase text-slate-400">{l}</p>
              <p className="text-[11px] font-extrabold text-navy">{v}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[8px] font-semibold text-slate-400">Ejemplo · los tuyos salen con tus datos</p>
      </div>

      {/* Menú (delante) */}
      <div className="animate-float-slower absolute bottom-0 left-6 w-[72%] rotate-[-2deg] rounded-2xl bg-navy p-4 shadow-2xl ring-1 ring-white/10">
        <p className="text-[9px] font-extrabold uppercase tracking-widest text-orange">Menú ajustado</p>
        {[
          ['Desayuno', 'Avena · leche · plátano'],
          ['Comida', 'Pollo · arroz · verdura'],
          ['Cena', 'Pescado · patata · ensalada'],
        ].map(([m, f]) => (
          <div key={m} className="mt-2 border-b border-white/10 pb-1.5 last:border-0">
            <p className="text-[10px] font-extrabold text-white">{m}</p>
            <p className="text-[9px] text-slate-400">{f}</p>
          </div>
        ))}
      </div>

      {/* Pegatina */}
      <div className="brand-gradient absolute -top-2 right-4 flex h-20 w-20 rotate-12 flex-col items-center justify-center rounded-full text-navy shadow-xl ring-4 ring-navy">
        <GiftIcon className="nav-gift-icon h-6 w-6" />
        <span className="font-display text-sm font-extrabold leading-none">GRATIS</span>
      </div>
    </div>
  )
}

const PLAN_ICONS = {
  volumen: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  definicion: 'M3 7l6 6 4-4 8 8M15 17h6v-6',
}

function PlanCard({ plan, active, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`group relative flex h-full flex-col rounded-[1.75rem] p-6 text-left transition-all duration-300 ${
        active
          ? 'bg-navy text-white shadow-2xl shadow-navy/25 ring-2 ring-orange'
          : 'bg-white text-navy shadow-sm ring-1 ring-slate-200 hover:-translate-y-1 hover:shadow-lg'
      }`}
    >
      <div className="flex items-start justify-between">
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
            active ? 'brand-gradient text-navy' : 'bg-orange/10 text-orange'
          }`}
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={PLAN_ICONS[plan.id]} />
          </svg>
        </span>
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${
            active ? 'border-orange bg-orange text-navy' : 'border-slate-300'
          }`}
        >
          {active && (
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </span>
      </div>
      <p className="mt-5 font-display text-2xl font-extrabold">{plan.name}</p>
      <p className={`mt-1 text-sm ${active ? 'text-slate-300' : 'text-text-secondary'}`}>{plan.tagline}</p>
      <p className={`mt-3 text-xs font-bold uppercase tracking-wider ${active ? 'text-orange' : 'text-orange-dark'}`}>
        {plan.split} · {plan.weeks} semanas
      </p>
      <ul className="mt-4 space-y-2">
        {plan.bullets.map((b) => (
          <li key={b} className={`flex gap-2 text-sm ${active ? 'text-slate-200' : 'text-navy-light'}`}>
            <svg className="mt-0.5 h-4 w-4 shrink-0 text-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
            {b}
          </li>
        ))}
      </ul>
    </button>
  )
}

export default function PlanGratis() {
  const [planId, setPlanId] = useState('volumen')
  const [form, setForm] = useState({
    sex: 'hombre',
    age: '',
    height: '',
    weight: '',
    activity: 'moderado',
    nombre: '',
    email: '',
    acepta: false,
    salud: false,
  })
  const [status, setStatus] = useState('idle') // idle | working | done | error
  const [error, setError] = useState(null)
  const [downloadCount, setDownloadCount] = useState(null)

  useEffect(() => {
    let cancelled = false
    getPublicDownloadCount().then(({ count }) => {
      if (!cancelled) setDownloadCount(count)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const previous = document.title
    document.title = 'Regalo: tu plan de volumen o definición gratis — Lógica Fit'
    return () => {
      document.title = previous
    }
  }, [])

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [key]: value }))
  }

  const plan = FREE_PLANS[planId]

  // Validación: números razonables
  const problems = useMemo(() => {
    const p = []
    const age = num(form.age)
    const height = num(form.height)
    const weight = num(form.weight)
    if (!(age >= 16 && age <= 90)) p.push('edad (16-90 años)')
    if (!(height >= 130 && height <= 230)) p.push('altura en cm')
    if (!(weight >= 35 && weight <= 250)) p.push('peso en kg')
    return p
  }, [form.age, form.height, form.weight])

  const emailInvalid = form.email.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())
  const canSubmit = problems.length === 0 && form.salud && !emailInvalid && status !== 'working'

  const macros = useMemo(() => {
    if (problems.length > 0) return null
    return calcMacros({
      sex: form.sex,
      age: num(form.age),
      height: num(form.height),
      weight: num(form.weight),
      activity: form.activity,
      goal: plan.goal,
    })
  }, [problems.length, form.sex, form.age, form.height, form.weight, form.activity, plan.goal])

  const submit = async (e) => {
    e.preventDefault()
    if (!canSubmit || !macros) return
    setStatus('working')
    setError(null)
    try {
      await generateFreePlan({ planId, macros, nombre: form.nombre.trim().split(' ')[0] })
    } catch (err) {
      setStatus('error')
      setError('No se pudo generar el PDF. Inténtalo de nuevo.')
      console.error(err)
      return
    }
    // El contador no debe impedir la descarga: si falla, solo se anota
    const { error: countError } = await registerFreePlanDownload({
      plan: planId,
      nombre: form.nombre,
      email: form.email,
      aceptaContacto: form.acepta,
    })
    if (countError) console.error('No se pudo registrar la descarga:', countError)
    setStatus('done')
  }

  return (
    <div className="overflow-x-clip bg-surface-soft pb-24">
      {/* HERO */}
      <section className="relative overflow-hidden bg-navy px-6 pb-28 pt-28 sm:pt-36">
        <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-0 h-[460px] w-[460px] rounded-full bg-orange/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-0 h-[380px] w-[380px] rounded-full bg-[#FDE349]/10 blur-3xl" />
        {/* Rejilla sutil de fondo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="text-center lg:text-left">
            <Reveal
              as="p"
              className="inline-flex items-center gap-2 rounded-full border border-orange/40 bg-orange/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-orange"
            >
              <GiftIcon className="nav-gift-icon h-4 w-4" />
              Regalo Lógica Fit
            </Reveal>

            <Reveal as="h1" delay={100} className="mt-6 font-display text-[2.6rem] font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
              Tu plan de{' '}
              <span className="relative inline-block">
                <span className="brand-gradient-text">{plan.name.toLowerCase()}</span>
                {/* Subrayado "a mano" */}
                <svg className="absolute -bottom-2 left-0 h-3 w-full" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 9 C 50 2, 150 2, 198 8" fill="none" stroke="#DBAA1E" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </span>
              ,<br className="hidden sm:block" /> gratis y con tus números.
            </Reveal>

            <Reveal as="p" delay={200} className="mx-auto mt-6 max-w-xl text-base text-slate-300 sm:text-lg lg:mx-0">
              Rutina de 8 semanas, tus calorías y macros calculados y un menú de ejemplo ajustado a ti. En un PDF, en
              menos de 2 minutos.
            </Reveal>

            <Reveal delay={300} className="mt-8 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              {['100 % gratis', 'Sin registrarte', 'Listo en 2 minutos'].map((chip) => (
                <span key={chip} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white">
                  <svg className="h-3.5 w-3.5 text-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                  {chip}
                </span>
              ))}
            </Reveal>

            <Reveal delay={400} className="mt-9 flex flex-col items-center gap-4 sm:flex-row lg:justify-start">
              <a
                href="#elige"
                className="brand-button group inline-flex items-center gap-2 rounded-full px-8 py-4 text-base font-extrabold"
              >
                <GiftIcon className="h-5 w-5" />
                Quiero mi plan gratis
                <span aria-hidden="true" className="transition-transform group-hover:translate-y-0.5">↓</span>
              </a>
              {downloadCount !== null && downloadCount >= MIN_COUNT_TO_SHOW && (
                <p className="text-sm font-semibold text-slate-300">
                  Ya lo han descargado{' '}
                  <span className="font-display font-extrabold text-white">
                    <CountUp to={downloadCount} format={(n) => n.toLocaleString('es-ES')} />
                  </span>{' '}
                  personas
                </p>
              )}
            </Reveal>
          </div>

          <Reveal delay={250}>
            <PdfMockup />
          </Reveal>
        </div>
      </section>

      <div id="elige" className="relative mx-auto -mt-14 max-w-4xl scroll-mt-24 px-6">
        {/* 1. Elige objetivo */}
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.values(FREE_PLANS).map((p, i) => (
            <Reveal key={p.id} delay={250 + i * 100} className="h-full">
              <PlanCard plan={p} active={planId === p.id} onSelect={() => setPlanId(p.id)} />
            </Reveal>
          ))}
        </div>

        {/* 2. Datos */}
        <Reveal className="mt-8">
          {status === 'done' ? (
            <div className="animate-fade-in-up rounded-[2rem] bg-white p-8 text-center shadow-sm ring-1 ring-slate-100 sm:p-10">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <h2 className="mt-5 font-display text-2xl font-extrabold text-navy">Tu plan ya se está descargando</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
                Si no lo ves, revisa la carpeta de descargas de tu móvil u ordenador. Este plan es igual para todos: si
                quieres que lo ajuste a ti cada semana, eso es el seguimiento 1:1.
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link to="/planes" className="brand-button rounded-full px-7 py-3.5 text-sm font-bold">
                  Ver el seguimiento 1:1
                </Link>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="rounded-full px-5 py-3 text-sm font-bold text-navy ring-1 ring-slate-200 transition hover:ring-navy"
                >
                  Descargar el otro plan
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-10">
              <h2 className="font-display text-2xl font-extrabold text-navy">Tus datos</h2>
              <p className="mt-1 text-sm text-text-secondary">Solo para calcular tus calorías. No se guardan.</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <span className="mb-2 block text-xs font-bold text-navy">Sexo</span>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      ['hombre', 'Hombre'],
                      ['mujer', 'Mujer'],
                    ].map(([v, l]) => (
                      <button
                        key={v}
                        type="button"
                        aria-pressed={form.sex === v}
                        onClick={() => setForm((f) => ({ ...f, sex: v }))}
                        className={`h-12 rounded-xl text-sm font-bold transition ${
                          form.sex === v ? 'bg-navy text-white' : 'bg-surface-soft text-navy ring-1 ring-slate-200'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
                {[
                  ['age', 'Edad', 'años', 'numeric'],
                  ['height', 'Altura', 'cm', 'numeric'],
                  ['weight', 'Peso', 'kg', 'decimal'],
                ].map(([key, label, unit, mode]) => (
                  <label key={key} className="block">
                    <span className="mb-2 block text-xs font-bold text-navy">{label}</span>
                    <div className="relative">
                      <input type="text" inputMode={mode} value={form[key]} onChange={set(key)} className={`${FIELD} pr-14`} />
                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                        {unit}
                      </span>
                    </div>
                  </label>
                ))}
                <div className="sm:col-span-2">
                  <span className="mb-2 block text-xs font-bold text-navy">Actividad fuera del gimnasio</span>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {ACTIVITY.map((a) => (
                      <button
                        key={a.value}
                        type="button"
                        aria-pressed={form.activity === a.value}
                        onClick={() => setForm((f) => ({ ...f, activity: a.value }))}
                        className={`rounded-xl px-4 py-3 text-left transition ${
                          form.activity === a.value ? 'bg-navy text-white' : 'bg-surface-soft text-navy ring-1 ring-slate-200'
                        }`}
                      >
                        <span className="block text-sm font-bold">{a.label}</span>
                        <span className={`block text-[11px] ${form.activity === a.value ? 'text-slate-300' : 'text-text-secondary'}`}>
                          {a.hint}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Vista previa de los números */}
              <div className="mt-6 grid grid-cols-4 gap-2 rounded-2xl bg-surface-soft p-3">
                {[
                  ['kcal', macros?.calories],
                  ['Proteína', macros && `${macros.protein} g`],
                  ['Carbos', macros && `${macros.carbs} g`],
                  ['Grasas', macros && `${macros.fat} g`],
                ].map(([label, value]) => (
                  <div key={label} className="text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
                    <p className={`mt-0.5 font-display text-base font-extrabold tabular-nums ${value ? 'text-navy' : 'text-slate-300'}`}>
                      {value ? (typeof value === 'number' ? value.toLocaleString('es-ES') : value) : '—'}
                    </p>
                  </div>
                ))}
              </div>

              {/* Contacto opcional */}
              <div className="mt-8 border-t border-slate-100 pt-6">
                <p className="text-sm font-bold text-navy">
                  ¿Quieres que te escriba? <span className="font-medium text-slate-400">(opcional)</span>
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <input type="text" placeholder="Tu nombre" value={form.nombre} onChange={set('nombre')} maxLength={80} className={FIELD} />
                  <input
                    type="email"
                    placeholder="Tu email"
                    value={form.email}
                    onChange={set('email')}
                    maxLength={160}
                    className={`${FIELD} ${emailInvalid ? 'border-red-300' : ''}`}
                  />
                </div>
                {form.email.trim() && (
                  <label className="mt-3 flex items-start gap-3 text-xs text-text-secondary">
                    <input type="checkbox" checked={form.acepta} onChange={set('acepta')} className="mt-0.5 h-4 w-4 accent-[#DBAA1E]" />
                    <span>
                      Acepto que Lógica Fit me escriba con consejos y novedades. Puedo darme de baja cuando quiera.{' '}
                      <Link to="/politica-privacidad" className="font-semibold text-navy underline underline-offset-2">
                        Política de privacidad
                      </Link>
                      .
                    </span>
                  </label>
                )}
              </div>

              <label className="mt-6 flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
                <input type="checkbox" checked={form.salud} onChange={set('salud')} className="mt-0.5 h-4 w-4 shrink-0 accent-[#B38612]" />
                <span>{SAFETY_NOTE} He leído este aviso.</span>
              </label>

              {error && <p className="mt-4 text-sm font-semibold text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={!canSubmit}
                className="brand-button mt-6 flex w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-50"
              >
                {status === 'working' ? 'Preparando tu PDF…' : `Descargar plan de ${plan.name.toLowerCase()}`}
              </button>
              {!canSubmit && status !== 'working' && (
                <p className="mt-2 text-center text-xs text-text-secondary">
                  {problems.length > 0
                    ? `Falta: ${problems.join(', ')}.`
                    : emailInvalid
                      ? 'Revisa el email o déjalo vacío.'
                      : 'Marca la casilla del aviso para continuar.'}
                </p>
              )}
            </form>
          )}
        </Reveal>
      </div>
    </div>
  )
}
