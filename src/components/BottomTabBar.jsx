/*
  Barra de navegación inferior de la app (Dashboard real y Demo).
  La píldora naranja se desliza hasta la pestaña activa.
*/

export const APP_TABS = [
  {
    id: "inicio",
    label: "Inicio",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />,
  },
  {
    id: "entreno",
    label: "Entreno",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />,
  },
  {
    id: "progreso",
    label: "Progreso",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />,
  },
  {
    id: "dieta",
    label: "Dieta",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />,
  },
  {
    id: "extras",
    label: "Extras",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />,
  },
]

export default function BottomTabBar({
  tabs = APP_TABS,
  active,
  onChange,
  className = "",
  compact = false,
}) {
  const index = Math.max(0, tabs.findIndex((t) => t.id === active))

  return (
    <nav
      aria-label="Secciones"
      className={`border border-slate-700/50 bg-navy shadow-2xl shadow-navy/40 ${className}`}
    >
      <div className="relative flex items-center">
        {/* Píldora deslizante */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 rounded-3xl bg-orange shadow-md shadow-orange/30 transition-transform duration-500 motion-reduce:transition-none"
          style={{
            width: `${100 / tabs.length}%`,
            transform: `translateX(${index * 100}%)`,
            transitionTimingFunction: "cubic-bezier(0.34, 1.35, 0.64, 1)",
          }}
        />

        {tabs.map((t, i) => {
          const isActive = i === index
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChange(t.id)}
              aria-current={isActive ? "page" : undefined}
              className={`relative z-10 flex flex-1 flex-col items-center justify-center rounded-3xl transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                compact ? "py-2" : "py-3"
              } ${isActive ? "text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              <svg
                className={`transition-transform duration-300 ${
                  compact ? "mb-0.5 h-4 w-4" : "mb-1 h-5 w-5"
                } ${isActive ? "-translate-y-0.5 scale-110" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                {t.icon}
              </svg>
              <span
                className={`font-extrabold tracking-wide ${
                  compact ? "text-[8px]" : "text-[9px]"
                }`}
              >
                {t.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
