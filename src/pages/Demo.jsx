import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import InicioTab from "../components/demo/tabs/InicioTab";
import EntrenoTab from "../components/demo/tabs/EntrenoTab";
import ProgresoTab from "../components/demo/tabs/ProgresoTab";
import DietaTab from "../components/demo/tabs/DietaTab";
import ExtrasTab from "../components/demo/tabs/ExtrasTab";
import BottomTabBar, { APP_TABS } from "../components/BottomTabBar";
import Reveal from "../components/ui/Reveal";

const TAB_IDS = APP_TABS.map((t) => t.id);

/* Descripción de cada pestaña para la guía lateral (desktop) */
const TAB_INFO = {
  inicio: "Lo que toca hoy, de un vistazo.",
  entreno:
    "Rutinas organizadas por días, ejercicios, series, repeticiones y vídeos de referencia.",
  progreso:
    "Peso, medidas, cargas y evolución, junto a tus actividades de Strava.",
  dieta: "Pautas y planificación nutricional siempre disponibles desde el móvil.",
  extras: "Herramientas y recursos complementarios a tu plan.",
};

export default function Demo() {
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const [active, setActive] = useState(
    TAB_IDS.includes(requestedTab) ? requestedTab : "inicio",
  );
  const scrollRef = useRef(null);

  const changeTab = (id) => {
    if (id === active) return;
    setActive(id);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  const content = {
    inicio: <InicioTab onNavigate={changeTab} />,
    entreno: <EntrenoTab />,
    progreso: <ProgresoTab />,
    dieta: <DietaTab />,
    extras: <ExtrasTab />,
  }[active];

  return (
    <div className="overflow-x-clip bg-surface-soft pb-28 pt-16">
      <div className="mx-auto max-w-2xl px-6 text-center">
        <Reveal
          as="p"
          className="text-xs font-semibold uppercase tracking-wide text-orange-dark"
        >
          Demo interactiva
        </Reveal>
        <Reveal
          as="h1"
          delay={100}
          className="mt-2 font-display text-3xl font-extrabold text-navy sm:text-4xl"
        >
          Esto es lo que ve un cliente real
        </Reveal>
        <Reveal as="p" delay={200} className="mt-3 text-sm text-text-secondary">
          Datos de ejemplo — así de claro se ve tu plan cada día, sin líos.
        </Reveal>
      </div>

      <div className="mx-auto mt-12 max-w-6xl px-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
        {/* MOCKUP DE MÓVIL */}
        <Reveal delay={250} className="relative lg:col-span-6 lg:col-start-2">
          {/* Brillo detrás del móvil */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange/15 blur-3xl"
          />

          <div className="relative mx-auto h-[700px] w-full max-w-[340px] rounded-[3rem] bg-gradient-to-b from-[#2a3444] via-[#0f172a] to-[#1a2334] p-[6px] shadow-2xl shadow-navy/30 ring-1 ring-slate-300/40">
            <div className="relative flex h-full flex-col overflow-hidden rounded-[2.6rem] bg-slate-50">
              {/* Barra de estado + isla */}
              <div className="relative flex h-9 shrink-0 items-center justify-between bg-slate-50 px-6">
                <span className="text-[11px] font-bold text-navy">9:41</span>
                <div className="absolute left-1/2 top-1.5 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
                <div className="flex items-center gap-1">
                  <svg className="h-2.5 w-2.5 text-navy" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M1 9h2v5H1zM5 6h2v8H5zM9 3h2v11H9zM13 1h2v13h-2z" />
                  </svg>
                  <div className="flex h-2.5 w-5 items-center rounded-[3px] border border-navy/60 p-[1.5px]">
                    <div className="h-full w-3/4 rounded-[1px] bg-navy" />
                  </div>
                </div>
              </div>

              {/* Mini navbar de la app */}
              <div className="flex shrink-0 items-center justify-between border-b border-slate-200/60 bg-white px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <img src="/brand/logo.png" alt="" className="h-6 w-6 rounded-full object-cover" />
                  <span className="font-display text-sm font-extrabold text-navy">
                    Lógica <span className="text-orange">Fit</span>
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="h-[2px] w-4 rounded bg-navy" />
                  <div className="h-[2px] w-4 rounded bg-navy" />
                  <div className="h-[2px] w-4 rounded bg-navy" />
                </div>
              </div>

              {/* Contenido scrolleable */}
              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto overflow-x-hidden px-5 pb-28 pt-5"
              >
                <div key={active} className="animate-fade-in-up">
                  {content}
                </div>
              </div>

              {/* BARRA INFERIOR (idéntica a la app real) */}
              <BottomTabBar
                compact
                active={active}
                onChange={changeTab}
                className="absolute bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] -translate-x-1/2 rounded-[1.75rem] p-1.5"
              />
            </div>
          </div>
        </Reveal>

        {/* GUÍA LATERAL (solo desktop): pulsa y el móvil cambia */}
        <div className="hidden lg:col-span-4 lg:col-start-8 lg:block">
          <Reveal as="p" className="text-xs font-bold uppercase tracking-[0.24em] text-orange">
            Recorre la app
          </Reveal>

          <div className="mt-6 divide-y divide-navy/10 border-y border-navy/10">
            {APP_TABS.map((tab, i) => {
              const isActive = tab.id === active;
              return (
                <Reveal key={tab.id} delay={150 + i * 90}>
                  <button
                    type="button"
                    onClick={() => changeTab(tab.id)}
                    aria-pressed={isActive}
                    className="group relative grid w-full grid-cols-[42px_1fr] gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange/60"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -top-px left-0 h-px bg-orange transition-all duration-500"
                      style={{ width: isActive ? "100%" : "0%" }}
                    />
                    <span
                      className={`pt-0.5 text-xs font-bold transition-colors duration-300 ${
                        isActive ? "text-orange" : "text-navy/30 group-hover:text-orange/70"
                      }`}
                    >
                      0{i + 1}
                    </span>
                    <span className="block">
                      <span
                        className={`block font-display text-lg font-bold transition-colors duration-300 ${
                          isActive ? "text-navy" : "text-navy/45 group-hover:text-navy/80"
                        }`}
                      >
                        {tab.label}
                      </span>
                      <span
                        className={`mt-1 block text-sm leading-6 transition-colors duration-300 ${
                          isActive ? "text-text-secondary" : "text-navy/35"
                        }`}
                      >
                        {TAB_INFO[tab.id]}
                      </span>
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-6 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-md flex-col items-center gap-2 text-center sm:max-w-2xl sm:flex-row sm:justify-between sm:text-left">
          <p className="font-display text-sm font-bold text-navy">
            ¿Te gusta cómo se ve? Empieza hoy →
          </p>
          <Link
            to="/planes"
            className="w-full shrink-0 rounded-full bg-orange px-7 py-3 text-center text-sm font-semibold text-white shadow-lg shadow-orange/25 transition hover:-translate-y-0.5 hover:bg-orange-dark sm:w-auto"
          >
            Quiero mi plan
          </Link>
        </div>
      </div>
    </div>
  );
}
