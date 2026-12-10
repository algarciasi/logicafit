import { useState } from 'react'
import { generateRoutinePdf, generateDietPdf } from '../../../lib/clientPdfs'
import { objetivoLabel } from '../../../lib/clients'
import { DIAS_SEMANA } from '../../../lib/routines'
import CountUp from '../../ui/CountUp'
import { demoClient, demoRoutineEntries, demoDietEntries } from '../demoData'

const DAY_MS = 24 * 60 * 60 * 1000

// 1 = lunes … 7 = domingo (misma convención que la app)
const todayAppDay = () => {
  const d = new Date().getDay()
  return d === 0 ? 7 : d
}

/*
  Las fechas de demoData son fijas y con el tiempo quedan en el pasado
  ("revisión: hace 3 meses"). Si ya pasaron, se recalculan desde hoy
  para que la demo parezca siempre una cuenta en marcha.
*/
const futureOr = (dateStr, fallbackDays) => {
  const d = dateStr ? new Date(dateStr) : null
  if (d && d.getTime() > Date.now()) return d
  return new Date(Date.now() + fallbackDays * DAY_MS)
}

const formatDate = (d) => d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })

const formatShortDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('es-ES', { month: 'short', year: 'numeric' })

function greeting() {
  const h = new Date().getHours()
  if (h < 7) return 'Buenas noches'
  if (h < 14) return 'Buenos días'
  if (h < 21) return 'Buenas tardes'
  return 'Buenas noches'
}

// Próximo día con entreno empezando por hoy
function nextTrainingDay() {
  const today = todayAppDay()
  for (let i = 0; i < 7; i++) {
    const value = ((today - 1 + i) % 7) + 1
    const items = demoRoutineEntries.filter((e) => e.dia_semana === value)
    if (items.length > 0) {
      return { dia: DIAS_SEMANA.find((d) => d.value === value), items, inDays: i }
    }
  }
  return null
}

const DownloadIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
)

export default function InicioTab({ onNavigate }) {
  const [downloading, setDownloading] = useState(null)
  const [pdfError, setPdfError] = useState(null)

  const handleDownload = async (type) => {
    setDownloading(type)
    setPdfError(null)
    try {
      if (type === 'rutina') await generateRoutinePdf(demoClient, demoRoutineEntries)
      if (type === 'dieta') await generateDietPdf(demoClient, demoDietEntries)
    } catch (e) {
      // Sin alert(): el aviso se queda dentro del móvil de la demo
      setPdfError('No se pudo generar el PDF: ' + (e?.message || e))
    } finally {
      setDownloading(null)
    }
  }

  const firstName = (demoClient.full_name || '').split(' ')[0]
  const revision = futureOr(demoClient.proxima_revision, 5)
  const vigencia = futureOr(demoClient.plan_vigente_hasta, 62)
  const daysToRevision = Math.max(0, Math.ceil((revision.getTime() - Date.now()) / DAY_MS))
  const next = nextTrainingDay()

  const stats = [
    { label: 'Edad', value: Number(demoClient.edad), suffix: ' años' },
    { label: 'Altura', value: Number(demoClient.altura), suffix: ' cm' },
    { label: 'Peso', value: Number(demoClient.peso), suffix: ' kg', decimals: true },
  ]

  return (
    <div className="flex flex-col gap-5">
      {/* Saludo */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-orange">{greeting()}</p>
          <h2 className="mt-0.5 font-display text-2xl font-extrabold text-navy">{firstName}</h2>
        </div>
        <div className="brand-gradient flex h-10 w-10 items-center justify-center rounded-full shadow-md">
          <span className="font-display text-sm font-extrabold uppercase text-navy">
            {firstName.charAt(0)}
          </span>
        </div>
      </div>

      {/* Hoy toca */}
      {next && (
        <button
          type="button"
          onClick={() => onNavigate?.('entreno')}
          className="group relative overflow-hidden rounded-[1.5rem] bg-white p-4 text-left shadow-sm ring-1 ring-slate-100 transition hover:shadow-md active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400">
                {next.inDays === 0 ? 'Hoy toca' : next.inDays === 1 ? 'Mañana toca' : `El ${next.dia?.label.toLowerCase()} toca`}
              </p>
              <p className="mt-1 font-display text-base font-extrabold text-navy">
                {next.items.length} ejercicios · {next.dia?.label}
              </p>
              <p className="mt-1 truncate text-[10px] font-semibold text-slate-500">
                {next.items
                  .slice(0, 3)
                  .map((e) => e.ejercicios?.nombre)
                  .filter(Boolean)
                  .join(' · ')}
                {next.items.length > 3 ? '…' : ''}
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-white transition group-hover:translate-x-0.5">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </div>
        </button>
      )}

      {/* Tarjeta navy */}
      <div className="relative overflow-hidden rounded-[1.75rem] bg-navy p-5 shadow-xl shadow-navy/20">
        <div aria-hidden="true" className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-orange/25 blur-[50px]" />
        <div aria-hidden="true" className="absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-[#DBAA1E]/15 blur-[50px]" />

        <div className="relative z-10">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Objetivo</p>
              <p className="mt-1 font-display text-base font-extrabold text-white">
                {objetivoLabel(demoClient.objetivo_entrenamiento)}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
              Activo
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 border-y border-white/10 py-4">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-[8px] font-bold uppercase tracking-widest text-slate-400">{s.label}</p>
                <p className="mt-0.5 font-display text-sm font-extrabold tabular-nums text-white">
                  {Number.isFinite(s.value) ? (
                    // CountUp redondea a enteros: para 78,4 kg cuenta décimas
                    s.decimals ? (
                      <CountUp
                        to={Math.round(s.value * 10)}
                        suffix={s.suffix}
                        format={(n) => (n / 10).toLocaleString('es-ES', { maximumFractionDigits: 1 })}
                      />
                    ) : (
                      <CountUp to={s.value} suffix={s.suffix} />
                    )
                  ) : (
                    '—'
                  )}
                </p>
              </div>
            ))}
          </div>

          {/* Cuenta atrás a la revisión */}
          <div className="mt-4 flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10">
              <span className="font-display text-lg font-extrabold leading-none text-orange tabular-nums">
                {daysToRevision}
              </span>
              <span className="mt-0.5 text-[7px] font-bold uppercase tracking-wider text-slate-400">días</span>
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Próxima revisión</p>
              <p className="mt-0.5 text-xs font-semibold text-white">{formatDate(revision)}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-[10px]">
            <div>
              <p className="font-bold uppercase tracking-widest text-slate-500">Plan</p>
              <p className="mt-0.5 font-semibold text-white">{demoClient.tipo_plan}</p>
            </div>
            <div>
              <p className="font-bold uppercase tracking-widest text-slate-500">Vigente hasta</p>
              <p className="mt-0.5 font-semibold text-white">{formatDate(vigencia)}</p>
            </div>
          </div>

          {demoClient.created_at && (
            <p className="mt-3 text-[9px] font-medium text-slate-500">
              Cliente desde {formatShortDate(demoClient.created_at)}
            </p>
          )}
        </div>
      </div>

      {/* PDFs reales */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleDownload('rutina')}
          disabled={downloading !== null}
          className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-95 disabled:opacity-60"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-navy">
            <DownloadIcon />
          </span>
          <span className="text-center text-[9px] font-bold uppercase tracking-wider text-navy">
            {downloading === 'rutina' ? 'Generando…' : 'Mi rutina'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleDownload('dieta')}
          disabled={downloading !== null}
          className="brand-gradient flex flex-col items-center justify-center gap-2 rounded-2xl p-4 shadow-lg shadow-orange/20 transition-all hover:-translate-y-0.5 active:scale-95 disabled:opacity-60"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/30 text-navy">
            <DownloadIcon />
          </span>
          <span className="text-center text-[9px] font-bold uppercase tracking-wider text-navy">
            {downloading === 'dieta' ? 'Generando…' : 'Mi dieta'}
          </span>
        </button>
      </div>

      {pdfError && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-center text-[10px] font-semibold text-red-600">{pdfError}</p>
      )}

      <p className="text-center text-[9px] font-medium text-slate-400">
        Los PDFs son de ejemplo, pero se generan de verdad, igual que en una cuenta real.
      </p>
    </div>
  )
}
