import { useEffect, useState } from "react"
import { useAuth } from "../context/AuthContext"
import { useClientProfile } from "../hooks/useClientProfile"
import InicioTab from "../components/dashboard/tabs/InicioTab"
import EntrenoTab from "../components/dashboard/tabs/EntrenoTab"
import ProgresoTab from "../components/dashboard/tabs/ProgresoTab"
import DietaTab from "../components/dashboard/tabs/DietaTab"
import ExtrasTab from "../components/dashboard/tabs/ExtrasTab"
import BottomTabBar from "../components/BottomTabBar"
import Toast, { useToast } from "../components/ui/Toast"
import RestTimerDock from "../components/dashboard/RestTimerDock"
import SubscriptionEnded, { getAccessState } from "../components/dashboard/SubscriptionEnded"
import { registerConnection } from "../lib/conexiones"

/* Esqueleto de carga: se ve la forma de la pantalla mientras llegan los datos */
function DashboardSkeleton() {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Cargando tu área...</span>
      <div className="h-4 w-1/3 animate-pulse rounded-full bg-slate-200" />
      <div className="h-8 w-2/3 animate-pulse rounded-xl bg-slate-200" />
      <div className="mt-6 h-44 animate-pulse rounded-3xl bg-slate-200/80" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-28 animate-pulse rounded-3xl bg-slate-200/70" />
        <div className="h-28 animate-pulse rounded-3xl bg-slate-200/70" />
      </div>
      <div className="h-24 animate-pulse rounded-3xl bg-slate-200/60" />
    </div>
  )
}

export default function Dashboard() {
  // eslint-disable-next-line no-unused-vars
  const { user } = useAuth()
  const { client, loading: clientLoading, error: clientError } = useClientProfile()
  const [active, setActive] = useState("inicio")
  // Muestra los avisos que lanzan las pestañas con notify()
  const [toast] = useToast()

  const changeTab = (id) => {
    if (id === active) return
    setActive(id)
    window.scrollTo({ top: 0 })
  }

  // Apunta la conexión (para la ficha del cliente en el admin)
  useEffect(() => {
    if (client?.id) registerConnection()
  }, [client?.id])

  // Sin suscripción activa: solo se ve el aviso con el botón de WhatsApp
  const access = getAccessState(client)

  const content = {
    inicio: <InicioTab client={client} onNavigate={changeTab} />,
    entreno: <EntrenoTab client={client} />,
    progreso: <ProgresoTab client={client} />,
    dieta: <DietaTab client={client} />,
    extras: <ExtrasTab client={client} />,
  }[active]

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-44">
      {/* Contenedor central simulando pantalla de móvil en desktop */}
      <div className="mx-auto max-w-md px-6">
        {clientError && (
          <div className="mb-6 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
            Error al cargar perfil: {clientError.message}
          </div>
        )}

        {clientLoading ? (
          <DashboardSkeleton />
        ) : access.blocked ? (
          // Sin plan vigente: se ve su Inicio borroso detrás de la ventana
          <>
            <div aria-hidden="true" className="pointer-events-none select-none blur-[3px]">
              <InicioTab client={client} />
            </div>
            <SubscriptionEnded client={client} reason={access.reason} />
          </>
        ) : (
          // key={active}: la animación de entrada se repite en cada cambio de pestaña
          <div key={active} className="animate-fade-in-up">
            {content}
          </div>
        )}
      </div>

      {/* BARRA DE NAVEGACIÓN INFERIOR (Estilo App Nativa) */}
      {!access.blocked && (
        <BottomTabBar
          active={active}
          onChange={changeTab}
          className="fixed bottom-6 left-1/2 z-40 w-[calc(100%-3rem)] max-w-md -translate-x-1/2 rounded-[2rem] p-2"
        />
      )}

      {/* Descanso entre series (encima de la barra de pestañas) */}
      <RestTimerDock offsetClass="bottom-28" />
      {/* Los avisos van un poco más arriba para no tapar el descanso */}
      <Toast toast={toast} offset="bottom-48" />
    </div>
  )
}
