import { useAuth } from '../../context/AuthContext'

const WHATSAPP_NUMBER = '34678951544'

const todayISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/*
  ¿Tiene acceso? Activo (o sin estado, como antes) y con la fecha
  "Vigente hasta" sin pasar. Se comprueba también la fecha aquí para que
  el aviso salga el mismo día que vence, sin esperar a la tarea nocturna
  que cambia el estado en Supabase.
*/
export function getAccessState(client) {
  if (!client) return { blocked: false }
  const status = client.status || 'activo'
  const expired = Boolean(client.plan_vigente_hasta) && String(client.plan_vigente_hasta).slice(0, 10) < todayISO()

  if (status === 'pausado' && !client.pausa_automatica) return { blocked: true, reason: 'pausa' }
  if (status === 'activo' && !expired) return { blocked: false }
  return { blocked: true, reason: 'finalizada' }
}

const COPY = {
  finalizada: {
    eyebrow: 'Suscripción finalizada',
    title: 'Tu suscripción ha finalizado',
    body: 'Contacta con Alberto para continuar tu seguimiento. En cuanto lo renueves, tendrás de nuevo tu rutina, tu dieta y todo tu progreso aquí.',
    whatsapp: 'Hola Alberto, mi suscripción de Lógica Fit ha finalizado y quiero continuar mi seguimiento.',
  },
  pausa: {
    eyebrow: 'Seguimiento en pausa',
    title: 'Tu seguimiento está en pausa',
    body: 'Cuando quieras retomarlo, escribe a Alberto y lo reactivamos. Tu progreso sigue guardado.',
    whatsapp: 'Hola Alberto, quiero retomar mi seguimiento en Lógica Fit.',
  },
}

/* Pantalla que ve el cliente cuando no tiene acceso */
export default function SubscriptionEnded({ client, reason = 'finalizada' }) {
  const { signOut } = useAuth()
  const copy = COPY[reason] || COPY.finalizada
  const firstName = (client?.full_name || '').split(' ')[0]
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(copy.whatsapp)}`

  return (
    <div className="relative animate-fade-in-up overflow-hidden rounded-[2rem] bg-navy px-6 pb-8 pt-10 text-center shadow-2xl shadow-navy/30">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-orange/25 blur-3xl" />

      <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-orange ring-1 ring-white/10">
        <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      </div>

      <p className="relative mt-6 text-[11px] font-extrabold uppercase tracking-[0.2em] text-orange">{copy.eyebrow}</p>
      <h1 className="relative mt-2 font-display text-2xl font-extrabold text-white">
        {firstName ? `${firstName}, ` : ''}
        {firstName ? copy.title.charAt(0).toLowerCase() + copy.title.slice(1) : copy.title}
      </h1>
      <p className="relative mx-auto mt-3 max-w-xs text-sm leading-relaxed text-slate-300">{copy.body}</p>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="relative mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-green-500/25 transition hover:-translate-y-0.5 hover:bg-[#20b858] active:scale-[0.98]"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 01-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 01-1.44-5.03c0-5.2 4.23-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 012.76 6.67c0 5.2-4.23 9.43-9.44 9.43zm8.02-17.46A11.26 11.26 0 0012.05.75C5.8.75.72 5.83.72 12.08c0 2 .52 3.95 1.51 5.66L.62 23.25l5.64-1.48a11.3 11.3 0 005.78 1.48h.01c6.25 0 11.33-5.08 11.33-11.33 0-3.03-1.18-5.88-3.31-8.02z" />
        </svg>
        Escribir a Alberto por WhatsApp
      </a>

      <button
        type="button"
        onClick={() => signOut?.()}
        className="relative mt-4 text-xs font-bold text-slate-400 transition hover:text-white"
      >
        Cerrar sesión
      </button>
    </div>
  )
}
