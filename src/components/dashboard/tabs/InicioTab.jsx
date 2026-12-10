import { useEffect, useState } from "react";
import { listClientRoutine } from "../../../lib/routines";
import { listClientDiet } from "../../../lib/diets";
import { listProgressHistory } from "../../../lib/notes";
import { generateRoutinePdf, generateDietPdf } from "../../../lib/clientPdfs";
import { objetivoLabel } from "../../../lib/clients";
import { notify } from "../../ui/Toast";
import EmptyState from "../EmptyState";
import CheckinCard from "../CheckinCard";

const STATUS = {
  activo: { label: "Activo", className: "border-emerald-400/30 bg-emerald-400/15 text-emerald-300" },
  pausado: { label: "Pausado", className: "border-amber-400/30 bg-amber-400/15 text-amber-300" },
  de_baja: { label: "De baja", className: "border-slate-400/30 bg-slate-400/15 text-slate-300" },
};

const getTodayAppDay = () => {
  const day = new Date().getDay();
  return day === 0 ? 7 : day;
};

function formatDate(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatShortDate(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/* Días hasta una fecha YYYY-MM-DD (negativo si ya pasó) */
function daysUntil(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = String(dateStr).slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(y, m - 1, d) - today) / 86400000);
}

function countdownText(days) {
  if (days === null) return null;
  if (days < 0) return "Pendiente";
  if (days === 0) return "Hoy";
  if (days === 1) return "Mañana";
  return `En ${days} días`;
}

/* Saludo según la hora */
function greeting() {
  const h = new Date().getHours();
  if (h < 6) return "Buenas noches";
  if (h < 14) return "Buenos días";
  if (h < 21) return "Buenas tardes";
  return "Buenas noches";
}

export default function InicioTab({ client, onNavigate }) {
  const [routineEntries, setRoutineEntries] = useState([]);
  const [dietEntries, setDietEntries] = useState([]);
  const [progressEntries, setProgressEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    if (!client?.id) {
      setLoading(false);
      return;
    }
    Promise.all([
      listClientRoutine(client.id),
      listClientDiet(client.id),
      listProgressHistory(client.id),
    ]).then(
      ([{ entries: routine }, { entries: diet }, { entries: progress }]) => {
        setRoutineEntries(routine || []);
        setDietEntries(diet || []);
        setProgressEntries(progress || []);
        setLoading(false);
      },
    );
  }, [client?.id]);

  if (!client) {
    return (
      <EmptyState
        icon="🔍"
        title="Ficha no encontrada"
        body="Tu cuenta existe pero no está vinculada a ningún cliente todavía. Escríbeme y lo reviso."
      />
    );
  }

  // El peso actual sale del registro de progreso más reciente.
  const latestProgressWeight = [...progressEntries]
    .filter((entry) => {
      const weight = Number.parseFloat(entry?.peso);
      return Number.isFinite(weight) && weight > 0;
    })
    .sort((a, b) => {
      const dateA = new Date(a?.fecha || a?.date || a?.created_at || a?.createdAt || 0).getTime();
      const dateB = new Date(b?.fecha || b?.date || b?.created_at || b?.createdAt || 0).getTime();
      return dateB - dateA;
    })[0]?.peso;

  const currentWeight =
    latestProgressWeight !== undefined && latestProgressWeight !== null
      ? Number.parseFloat(latestProgressWeight)
      : client.peso;

  const hasPlanInfo =
    client.tipo_plan ||
    client.plan_vigente_hasta ||
    client.proxima_revision ||
    client.objetivo_entrenamiento ||
    currentWeight ||
    client.altura ||
    client.edad;
  const hasAnything =
    hasPlanInfo || routineEntries.length > 0 || dietEntries.length > 0;

  const handleDownload = async (type) => {
    setDownloading(type);
    try {
      if (type === "rutina") await generateRoutinePdf(client, routineEntries);
      if (type === "dieta") await generateDietPdf(client, dietEntries);
    } catch (e) {
      notify("No se pudo generar el PDF: " + (e?.message || e), "error");
    } finally {
      setDownloading(null);
    }
  };

  const personalStats = [
    client.edad && { label: "Edad", value: `${client.edad} años` },
    client.altura && { label: "Altura", value: `${client.altura} cm` },
    currentWeight && { label: "Peso actual", value: `${currentWeight} kg` },
    client.created_at && {
      label: "Miembro desde",
      value: formatShortDate(client.created_at),
    },
  ].filter(Boolean);

  // Entreno de hoy
  const today = getTodayAppDay();
  const todayExercises = routineEntries
    .filter((e) => Number(e.dia_semana) === today)
    .sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0));

  const status = STATUS[client.status || "activo"] || STATUS.activo;
  const revisionDays = daysUntil(client.proxima_revision);
  const firstName = (client.full_name || "").trim().split(/\s+/)[0];

  return (
    <div className="flex flex-col gap-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-orange">Mi panel</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-navy">
            {greeting()}
            {firstName ? `, ${firstName}` : ""}
          </h2>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy text-white shadow-md">
          <span className="font-display text-xl font-bold uppercase">
            {client.full_name?.charAt(0) || "A"}
          </span>
        </div>
      </div>

      {loading && (
        <div className="flex animate-pulse flex-col gap-4" role="status">
          <span className="sr-only">Cargando tus datos…</span>
          <div className="h-28 rounded-[1.75rem] bg-slate-200/70" />
          <div className="h-56 rounded-[2rem] bg-slate-200/70" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-28 rounded-3xl bg-slate-200/60" />
            <div className="h-28 rounded-3xl bg-slate-200/60" />
          </div>
        </div>
      )}

      {!loading && !hasAnything && (
        <EmptyState
          icon="🗓️"
          title="Sin entreno asignado"
          body="En cuanto diseñe tu plan lo verás aquí. Si tienes prisa, escríbeme."
        />
      )}

      {/* HOY TOCA */}
      {!loading && routineEntries.length > 0 && (
        <button
          type="button"
          onClick={() => onNavigate?.("entreno")}
          disabled={!onNavigate}
          className="brand-gradient group relative overflow-hidden rounded-[1.75rem] p-5 text-left text-navy shadow-[0_10px_28px_rgba(219,170,30,0.18)] transition hover:-translate-y-0.5 active:translate-y-0 disabled:hover:translate-y-0"
        >
          <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-navy/60">Hoy toca</p>

          {todayExercises.length > 0 ? (
            <>
              <p className="mt-1 font-display text-xl font-extrabold">
                {todayExercises.length} {todayExercises.length === 1 ? "ejercicio" : "ejercicios"}
              </p>
              <p className="mt-1 line-clamp-1 text-xs font-semibold text-navy/70">
                {todayExercises
                  .slice(0, 3)
                  .map((e) => e.ejercicios?.nombre)
                  .filter(Boolean)
                  .join(" · ")}
                {todayExercises.length > 3 ? " · …" : ""}
              </p>
            </>
          ) : (
            <>
              <p className="mt-1 font-display text-xl font-extrabold">Descanso</p>
              <p className="mt-1 text-xs font-semibold text-navy/70">
                Hoy no tienes entreno. Recuperar también es entrenar.
              </p>
            </>
          )}

          {onNavigate && (
            <span className="absolute right-5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-navy text-white transition-transform group-hover:translate-x-0.5">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="m9 5 7 7-7 7" />
              </svg>
            </span>
          )}
        </button>
      )}

      {/* CHECK-IN SEMANAL: aparece solo si falta el de esta semana */}
      {!loading && <CheckinCard client={client} />}

      {/* TARJETA PRINCIPAL */}
      {!loading && hasPlanInfo && (
        <div className="relative overflow-hidden rounded-[2rem] border border-slate-700/50 bg-navy p-6 shadow-xl shadow-navy/20">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-orange opacity-15 blur-[50px]"></div>

          <div className="relative z-10 flex flex-col gap-5">
            {/* Nombre + datos personales */}
            <div className="border-b border-slate-700 pb-5">
              <p className="font-display text-2xl font-extrabold text-white">
                {client.full_name || "Atleta"}
              </p>

              {personalStats.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                  {personalStats.map((stat) => (
                    <div key={stat.label}>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{stat.label}</p>
                      <p className="mt-1 text-sm font-semibold text-white">{stat.value}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Objetivo */}
            <div className="flex items-center justify-between border-b border-slate-700 pb-5">
              <div>
                <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-slate-400">Objetivo actual</p>
                <p className="font-display text-xl font-bold text-white">
                  {client.objetivo_entrenamiento ? objetivoLabel(client.objetivo_entrenamiento) : "No definido"}
                </p>
              </div>
              {/* Antes ponía "Activo" siempre, aunque el plan estuviera pausado */}
              <div className={`rounded-xl border px-3 py-1.5 ${status.className}`}>
                <span className="text-[10px] font-extrabold uppercase tracking-wider">{status.label}</span>
              </div>
            </div>

            {/* Plan */}
            <div className="grid grid-cols-2 gap-4">
              {client.tipo_plan && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Plan</p>
                  <p className="mt-1 text-sm font-semibold text-white">{client.tipo_plan}</p>
                </div>
              )}
              {client.plan_vigente_hasta && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Vigencia</p>
                  <p className="mt-1 text-sm font-semibold text-white">Hasta {formatDate(client.plan_vigente_hasta)}</p>
                </div>
              )}
              {client.proxima_revision && (
                <div className="col-span-2 mt-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Próxima revisión</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/50 px-3 py-2">
                      <span className="relative flex h-2 w-2">
                        {revisionDays !== null && revisionDays <= 2 && (
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange opacity-60 motion-reduce:animate-none" />
                        )}
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-orange" />
                      </span>
                      <span className="text-sm font-semibold text-white">{formatDate(client.proxima_revision)}</span>
                    </div>
                    {countdownText(revisionDays) && (
                      <span className="rounded-full bg-orange/20 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-orange">
                        {countdownText(revisionDays)}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* BOTONES DE DESCARGA */}
      {!loading && (routineEntries.length > 0 || dietEntries.length > 0) && (
        <div className="mt-2 grid grid-cols-2 gap-4">
          {routineEntries.length > 0 && (
            <button
              type="button"
              onClick={() => handleDownload("rutina")}
              disabled={downloading === "rutina"}
              className="group flex flex-col items-center justify-center gap-3 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:border-navy/30 hover:shadow-md active:scale-95 disabled:opacity-50 disabled:active:scale-100"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 text-navy transition-colors group-hover:bg-navy/5">
                <svg className={`h-6 w-6 ${downloading === "rutina" ? "animate-bounce" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="text-center text-[11px] font-bold uppercase tracking-wider text-navy">
                {downloading === "rutina" ? "Generando..." : "Descargar Rutina"}
              </span>
            </button>
          )}

          {dietEntries.length > 0 && (
            <button
              type="button"
              onClick={() => handleDownload("dieta")}
              disabled={downloading === "dieta"}
              className="group flex flex-col items-center justify-center gap-3 rounded-3xl border border-orange-dark bg-orange p-5 shadow-lg shadow-orange/20 transition-all hover:bg-orange-dark active:scale-95 disabled:opacity-50 disabled:active:scale-100"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-white">
                <svg className={`h-6 w-6 ${downloading === "dieta" ? "animate-bounce" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="text-center text-[11px] font-bold uppercase tracking-wider text-white">
                {downloading === "dieta" ? "Generando..." : "Descargar Dieta"}
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
