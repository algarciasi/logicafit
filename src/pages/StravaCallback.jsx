import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useClientProfile } from '../hooks/useClientProfile'
import { exchangeStravaCode } from '../lib/strava'
import StatusIcon from '../components/ui/StatusIcon'

const REDIRECT_MS = 1500
const STRAVA_ORANGE = '#FC4C02'

const ICON_STATUS = { procesando: 'loading', ok: 'ok', error: 'error' }

/* Barra que se llena mientras te redirigimos al panel */
function RedirectBar() {
  const [filled, setFilled] = useState(false)

  useEffect(() => {
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setFilled(true))
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [])

  return (
    <div className="mt-6 h-1 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
      <div
        className="h-full rounded-full"
        style={{
          backgroundColor: STRAVA_ORANGE,
          width: filled ? '100%' : '0%',
          transition: `width ${REDIRECT_MS}ms linear`,
        }}
      />
    </div>
  )
}

export default function StravaCallback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { client, loading: clientLoading } = useClientProfile()
  const [status, setStatus] = useState('procesando') // procesando | error | ok
  const [errorMsg, setErrorMsg] = useState(null)

  useEffect(() => {
    if (clientLoading) return

    const code = searchParams.get('code')
    const stravaError = searchParams.get('error')

    if (stravaError) {
      setStatus('error')
      setErrorMsg('Has cancelado la conexión con Strava.')
      return
    }

    if (!code) {
      setStatus('error')
      setErrorMsg('Falta el código de autorización de Strava.')
      return
    }

    if (!client) {
      setStatus('error')
      setErrorMsg('No encontramos tu ficha de cliente.')
      return
    }

    exchangeStravaCode(code, client.id).then(({ data, error }) => {
      if (error || data?.error) {
        setStatus('error')
        setErrorMsg(error?.message || JSON.stringify(data?.error))
        return
      }
      setStatus('ok')
      setTimeout(() => navigate('/dashboard'), REDIRECT_MS)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientLoading, client])

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-surface-soft px-6 py-16">
      <div
        className="w-full max-w-sm overflow-hidden rounded-[2rem] bg-white text-center shadow-[0_8px_30px_rgb(0,0,0,0.05)] ring-1 ring-slate-100/80"
        aria-live="polite"
      >
        {/* Cabecera: Lógica Fit ↔ Strava */}
        <div className="flex items-center justify-center gap-3 border-b border-slate-100 px-6 py-4">
          <span className="font-display text-sm font-extrabold text-navy">
            Lógica<span className="text-orange">Fit</span>
          </span>
          <span className="flex gap-1" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`h-1 w-1 rounded-full bg-slate-300 ${
                  status === 'procesando' ? 'animate-pulse' : ''
                }`}
                style={{ animationDelay: `${i * 200}ms` }}
              />
            ))}
          </span>
          <span className="text-sm font-extrabold" style={{ color: STRAVA_ORANGE }}>
            Strava
          </span>
        </div>

        <div className="p-8">
          <StatusIcon status={ICON_STATUS[status]} />

          {status === 'procesando' && (
            <p className="mt-5 text-sm text-text-secondary">Conectando con Strava…</p>
          )}

          {status === 'ok' && (
            <>
              <p className="mt-5 font-display text-lg font-bold text-navy">¡Conectado!</p>
              <p className="mt-1 text-sm text-text-secondary">Te llevamos a tu panel…</p>
              <RedirectBar />
            </>
          )}

          {status === 'error' && (
            <>
              <p className="mt-5 font-display text-lg font-bold text-navy">
                No se pudo conectar
              </p>
              <p className="mt-1 break-words text-sm text-text-secondary">{errorMsg}</p>
              <Link
                to="/dashboard"
                className="group mt-6 inline-flex items-center gap-2 text-sm font-bold text-navy transition-colors hover:text-orange"
              >
                Volver a tu panel
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
