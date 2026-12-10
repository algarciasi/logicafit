import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getClientById } from "../../lib/clients";
import { listClientDiet, addDietEntry, deleteDietEntry } from "../../lib/diets";
import { listWeightHistory } from "../../lib/notes";
import { listClientRoutine } from "../../lib/routines";
import { listRoutineHistory, listDietHistory } from "../../lib/history";
import WeightChart from "../../components/dashboard/WeightChart";
import ExerciseLogPanel from "../../components/admin/ExerciseLogPanel";
import CheckinReviewPanel from "../../components/admin/CheckinReviewPanel";
import ConnectionsPanel from "../../components/admin/ConnectionsPanel";
import MealFoodPicker from "../../components/admin/MealFoodPicker";
import DietInstructionEditor from "../../components/admin/DietInstructionEditor";
import DietEntryEditModal from "../../components/admin/DietEntryEditModal";
import AdminRoutineEditor from "../../components/admin/AdminRoutineEditor";
import ClientPlanEditor from "../../components/admin/ClientPlanEditor";
import RoutineHistoryPanel from "../../components/admin/RoutineHistoryPanel";
import DietHistoryPanel from "../../components/admin/DietHistoryPanel";
import ClientAvatar from "../../components/admin/ClientAvatar";
import ConfirmDeleteButton from "../../components/admin/ConfirmDeleteButton";
import Toast, { useToast } from "../../components/ui/Toast";
import Reveal from "../../components/ui/Reveal";
import { diaLabel } from "../../lib/routines";
import { generateRoutinePdf, generateDietPdf } from "../../lib/clientPdfs";
import { formatObjetivo } from "../../lib/formatObjetivo";

import { MEALS } from "../../lib/macros";

const SECTIONS = [
  { id: "progreso", label: "Progreso" },
  { id: "checkins", label: "Check-ins" },
  { id: "plan", label: "Plan" },
  { id: "dieta", label: "Dieta" },
  { id: "rutina", label: "Rutina" },
];

const STATUS_STYLES = {
  activo: { label: "Activo", className: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  pausado: { label: "Pausado", className: "bg-amber-50 text-amber-700", dot: "bg-amber-400" },
  de_baja: { label: "De baja", className: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
};

/* Teléfono → enlace de WhatsApp (añade 34 si es un número español de 9 cifras) */
function whatsappUrl(telefono) {
  const digits = String(telefono || "").replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits.length === 9 ? `34${digits}` : digits}`;
}

/* ---------- Piezas de la página ---------- */

function SectionTitle({ number, title, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex items-baseline gap-3 font-display text-xl font-extrabold tracking-tight text-navy">
        <span className="text-sm text-orange">{number}</span>
        {title}
      </h2>
      {children}
    </div>
  );
}

function PdfButton({ onClick, loading, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-navy ring-1 ring-slate-200 transition-all hover:ring-navy disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:ring-slate-200"
    >
      {loading ? (
        <>
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
            <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
          Generando...
        </>
      ) : (
        <>
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          Previsualizar PDF
        </>
      )}
    </button>
  );
}

/* Navegación fija entre secciones, resalta la que estás viendo */
function SectionNav() {
  const [active, setActive] = useState(SECTIONS[0].id);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const elements = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const goTo = (id) => {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav
      aria-label="Secciones del cliente"
      className="sticky top-20 z-30 -mx-2 mt-6 rounded-2xl bg-slate-50/85 px-2 py-2 backdrop-blur"
    >
      <div className="flex gap-1 overflow-x-auto rounded-full bg-white p-1 ring-1 ring-slate-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {SECTIONS.map((s) => {
          const isActive = s.id === active;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => goTo(s.id)}
              aria-current={isActive ? "true" : undefined}
              className={`flex-1 shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all duration-300 ${
                isActive ? "bg-navy text-white shadow-sm" : "text-slate-500 hover:text-navy"
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function DetailSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 px-6 pt-32 pb-20 lg:px-8">
      <div role="status" className="mx-auto max-w-3xl space-y-4">
        <span className="sr-only">Cargando…</span>
        <div className="h-3 w-28 animate-pulse rounded-full bg-slate-200" />
        <div className="flex items-center gap-4 rounded-3xl bg-white p-6 ring-1 ring-slate-100">
          <div className="h-16 w-16 animate-pulse rounded-full bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-5 w-1/2 animate-pulse rounded-full bg-slate-200" />
            <div className="h-3 w-2/3 animate-pulse rounded-full bg-slate-100" />
          </div>
        </div>
        <div className="h-11 animate-pulse rounded-full bg-slate-200/70" />
        <div className="h-56 animate-pulse rounded-3xl bg-slate-200/60" />
        <div className="h-40 animate-pulse rounded-3xl bg-slate-200/50" />
      </div>
    </div>
  );
}

export default function AdminClientDetail() {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [dietEntries, setDietEntries] = useState([]);
  const [weightHistory, setWeightHistory] = useState([]);
  const [routineEntries, setRoutineEntries] = useState([]);
  const [routineHistory, setRoutineHistory] = useState([]);
  const [dietHistory, setDietHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [generatingRoutinePdf, setGeneratingRoutinePdf] = useState(false);
  const [editingDietEntry, setEditingDietEntry] = useState(null);
  const [toast, showToast] = useToast();

  const loadAll = async () => {
    const [
      { client, error: clientError },
      { entries },
      { entries: weights },
      { entries: routine },
      { entries: routineHist },
      { entries: dietHist },
    ] = await Promise.all([
      getClientById(id),
      listClientDiet(id),
      listWeightHistory(id),
      listClientRoutine(id),
      listRoutineHistory(id),
      listDietHistory(id),
    ]);
    setClient(client);
    setError(clientError);
    setDietEntries(entries);
    setWeightHistory(weights);
    setRoutineEntries(routine);
    setRoutineHistory(routineHist);
    setDietHistory(dietHist);
    setLoading(false);
  };

  useEffect(() => {
    setLoading(true);
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleAddMealFood = async (mealId, food, grams, diaSemana, opcion, unidad = 'g', notas = '') => {
    const { error } = await addDietEntry({
      clientId: id,
      foodId: food.id,
      momentoDia: mealId,
      diaSemana,
      opcion,
      cantidadG: grams,
      unidad,
      notas,
    });
    // El aviso y la recarga los hace MealFoodPicker una sola vez al terminar
    if (error) console.error("Error al guardar alimento:", error);
    return { error };
  };

  const handlePreviewRoutinePDF = async () => {
    setGeneratingRoutinePdf(true);
    try {
      await generateRoutinePdf(client, routineEntries, true);
    } catch (err) {
      showToast("Error al previsualizar la rutina: " + err.message, "error");
    } finally {
      setGeneratingRoutinePdf(false);
    }
  };

  const handleDelete = async (entryId) => {
    const { error } = await deleteDietEntry(entryId);
    if (error) {
      showToast("Error al borrar: " + error.message, "error");
      return;
    }
    showToast("Alimento eliminado");
    loadAll();
  };

  const handlePreviewPDF = async () => {
    setGeneratingPdf(true);
    try {
      await generateDietPdf(client, dietEntries, true);
    } catch (err) {
      showToast("Error al previsualizar PDF: " + err.message, "error");
    } finally {
      setGeneratingPdf(false);
    }
  };

  if (loading) {
    return <DetailSkeleton />;
  }

  if (error || !client) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 pt-32 pb-20 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            No se pudo cargar este cliente{error ? `: ${error.message}` : ""}.
          </p>
        </div>
      </div>
    );
  }

  const entriesByMeal = MEALS.map((meal) => ({
    meal,
    items: dietEntries.filter((e) => e.momento_dia === meal.id),
  }));

  const status = STATUS_STYLES[client.status || "activo"] || STATUS_STYLES.activo;
  const whatsapp = whatsappUrl(client.telefono);

  return (
    <div className="min-h-screen bg-slate-50 px-6 pt-32 pb-20 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/admin/clientes"
          className="group inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-navy"
        >
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
          Volver a clientes
        </Link>

        {/* Ficha del cliente */}
        <Reveal className="mt-4 rounded-3xl bg-white p-6 ring-1 ring-slate-100 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <ClientAvatar client={client} size="h-16 w-16 text-lg" />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-display text-2xl font-extrabold tracking-tight text-navy">
                  {client.full_name || client.email}
                </h1>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${status.className}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                  {status.label}
                </span>
              </div>
              <p className="mt-1 truncate text-sm text-text-secondary">
                {client.email} {client.telefono ? `· ${client.telefono}` : ""}
              </p>
              {client.objetivo_entrenamiento && (
                <p className="mt-2 inline-flex rounded-full bg-orange/10 px-3 py-1 text-xs font-bold text-orange-dark">
                  Objetivo: {formatObjetivo(client.objetivo_entrenamiento)}
                </p>
              )}
            </div>

            <div className="flex gap-2 sm:flex-col">
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-bold text-white transition hover:brightness-95"
                >
                  WhatsApp
                </a>
              )}
              {client.email && (
                <a
                  href={`mailto:${client.email}`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-navy ring-1 ring-slate-200 transition hover:ring-navy"
                >
                  Email
                </a>
              )}
            </div>
          </div>

          {/* Mini resumen */}
          <dl className="mt-6 grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 pt-5 text-center">
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Registros de peso</dt>
              <dd className="mt-1 font-display text-xl font-extrabold text-navy">{weightHistory.length}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Alimentos en dieta</dt>
              <dd className="mt-1 font-display text-xl font-extrabold text-navy">{dietEntries.length}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Ejercicios en rutina</dt>
              <dd className="mt-1 font-display text-xl font-extrabold text-navy">{routineEntries.length}</dd>
            </div>
          </dl>

          {/* Últimas conexiones */}
          <ConnectionsPanel client={client} />
        </Reveal>

        <SectionNav />

        {/* 01 · PROGRESO */}
        <section id="progreso" className="mt-8 scroll-mt-40">
          <SectionTitle number="01" title="Progreso" />
          <Reveal className="mt-4">
            <WeightChart points={weightHistory} />
          </Reveal>
          <Reveal className="mt-6">
            <ExerciseLogPanel clientId={id} />
          </Reveal>
        </section>

        {/* 02 · CHECK-INS */}
        <section id="checkins" className="mt-12 scroll-mt-40">
          <SectionTitle number="02" title="Check-ins" />
          <div className="mt-4">
            <CheckinReviewPanel clientId={id} />
          </div>
        </section>

        {/* 03 · PLAN */}
        <section id="plan" className="mt-12 scroll-mt-40">
          <SectionTitle number="03" title="Plan" />
          <Reveal className="mt-4">
            <ClientPlanEditor client={client} onSaved={loadAll} />
          </Reveal>
        </section>

        {/* 04 · DIETA */}
        <section id="dieta" className="mt-12 scroll-mt-40">
          <SectionTitle number="04" title="Asignar dieta">
            <PdfButton
              onClick={handlePreviewPDF}
              loading={generatingPdf}
              disabled={dietEntries.length === 0}
            />
          </SectionTitle>

          <div className="mt-4">
            <DietInstructionEditor clientId={id} />
          </div>

          <div className="mt-4 space-y-4">
            {entriesByMeal.map(({ meal, items }, i) => (
              <Reveal
                key={meal.id}
                delay={Math.min(i, 3) * 60}
                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-display text-sm font-bold text-navy">
                    {meal.icon} {meal.label}
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      items.length > 0 ? "bg-navy text-white" : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {items.length} {items.length === 1 ? "alimento" : "alimentos"}
                  </span>
                </div>

                <DietInstructionEditor
                  clientId={id}
                  mealId={meal.id}
                  mealLabel={meal.label}
                  compact
                />

                {items.length === 0 ? (
                  <p className="mt-2 text-xs text-text-secondary">
                    Sin alimentos asignados.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-1.5">
                    {items.map((it) => (
                      <li
                        key={it.id}
                        className="animate-fade-in rounded-lg bg-surface-soft px-3 py-2 text-xs transition-colors hover:bg-slate-100"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-navy-light">
                              {it.foods?.nombre} — {it.cantidad_g}{it.unidad || 'g'}
                            </p>

                            <p className="mt-0.5 text-[10px] text-text-secondary">
                              {it.dia_semana
                                ? diaLabel(it.dia_semana)
                                : "Todos los días"}
                              {it.opcion ? ` · Opción ${it.opcion}` : ""}
                            </p>

                            {it.notas && (
                              <div className="mt-2 border-l-2 border-orange/40 pl-2.5">
                                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                                  Indicaciones
                                </p>
                                <p className="mt-0.5 whitespace-pre-line text-[11px] font-medium leading-4 text-slate-600">
                                  {it.notas}
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setEditingDietEntry(it)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-400 ring-1 ring-slate-200 transition hover:text-navy"
                              aria-label={`Editar ${it.foods?.nombre || 'alimento'}`}
                              title="Editar alimento"
                            >
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>

                            <ConfirmDeleteButton
                              label={it.foods?.nombre || 'alimento'}
                              onConfirm={() => handleDelete(it.id)}
                            />
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <MealFoodPicker mealId={meal.id} onAdd={handleAddMealFood} onSaved={loadAll} />
              </Reveal>
            ))}
          </div>

          <DietHistoryPanel
            clientId={id}
            dietEntries={dietEntries}
            history={dietHistory}
            onChange={loadAll}
          />
        </section>

        {/* 05 · RUTINA */}
        <section id="rutina" className="mt-12 scroll-mt-40">
          <SectionTitle number="05" title="Asignar rutina">
            <PdfButton
              onClick={handlePreviewRoutinePDF}
              loading={generatingRoutinePdf}
              disabled={routineEntries.length === 0}
            />
          </SectionTitle>

          <div className="mt-4">
            <AdminRoutineEditor
              clientId={id}
              entries={routineEntries}
              onChange={loadAll}
            />
          </div>

          <RoutineHistoryPanel
            clientId={id}
            routineEntries={routineEntries}
            history={routineHistory}
            onChange={loadAll}
          />
        </section>
      </div>

      <DietEntryEditModal
        entry={editingDietEntry}
        open={Boolean(editingDietEntry)}
        onClose={() => setEditingDietEntry(null)}
        onSaved={loadAll}
      />

      <Toast toast={toast} />
    </div>
  );
}
