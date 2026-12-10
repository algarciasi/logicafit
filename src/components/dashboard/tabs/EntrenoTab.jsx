import { useEffect, useState } from "react";
import { listClientRoutine, DIAS_SEMANA } from "../../../lib/routines";
import { listRoutineHistory } from "../../../lib/history";
import ExerciseLogItem from "../ExerciseLogItem";
import HistoryPanel from "../HistoryPanel";
import EmptyState from "../EmptyState";

// 1 = lunes … 7 = domingo (misma convención que la app)
const getTodayAppDay = () => {
  const day = new Date().getDay();
  return day === 0 ? 7 : day;
};

export default function EntrenoTab({ client }) {
  const [entries, setEntries] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const today = getTodayAppDay();

  useEffect(() => {
    if (!client?.id) {
      setLoading(false);
      return;
    }

    Promise.all([
      listClientRoutine(client.id),
      listRoutineHistory(client.id),
    ]).then(([{ entries, error }, { entries: hist }]) => {
      setEntries(entries || []);
      setError(error);
      setHistory(hist || []);
      setLoading(false);
    });
  }, [client?.id]);

  if (!client) {
    return (
      <EmptyState
        icon="🔍"
        title="Ficha no encontrada"
        body="Escríbeme para revisarlo."
      />
    );
  }

  if (loading) {
    return (
      <div className="flex animate-pulse flex-col gap-4" role="status">
        <span className="sr-only">Cargando tu rutina…</span>
        <div className="h-6 w-1/3 rounded bg-slate-200" />
        <div className="flex gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-10 w-14 rounded-xl bg-slate-100" />
          ))}
        </div>
        <div className="h-28 rounded-[1.5rem] bg-slate-100" />
        <div className="h-28 rounded-[1.5rem] bg-slate-100" />
      </div>
    );
  }

  if (error) {
    return (
      <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
        Error al cargar tu rutina: {error.message}
      </p>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="space-y-6 pb-24">
        <EmptyState
          icon="🏋️"
          title="Sin rutina activa"
          body="Aquí aparecerán tus ejercicios en cuanto te asigne tu plan."
        />

        {history.length > 0 && (
          <HistoryPanel
            title="Rutinas anteriores"
            entries={history}
            nameKey="nombre_rutina"
          />
        )}
      </div>
    );
  }

  const entriesByDay = DIAS_SEMANA.map((dia) => ({
    dia,
    items: entries
      .filter((entry) => Number(entry.dia_semana) === Number(dia.value))
      .sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0)),
  })).filter((day) => day.items.length > 0);

  const trainsToday = entriesByDay.some(({ dia }) => dia.value === today);

  const goToDay = (value) => {
    document
      .getElementById(`entreno-dia-${value}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="flex flex-col gap-8 pb-24 animate-fade-in">
      {/* Cabecera */}
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-orange">
          Tu plan activo
        </p>

        <h2 className="mt-1 font-display text-3xl font-extrabold text-navy">
          Entrenamiento
        </h2>

        <p className="mt-2 max-w-xl text-sm font-medium leading-relaxed text-slate-500">
          Toca el nombre de un ejercicio para ver su vídeo técnico. Usa el
          cuaderno para registrar tus pesos y repeticiones.
        </p>

        {/* Accesos rápidos a cada día; el de hoy resaltado */}
        <nav aria-label="Días de entrenamiento" className="mt-5 flex flex-wrap gap-2">
          {entriesByDay.map(({ dia }) => {
            const isToday = dia.value === today;
            return (
              <button
                key={dia.value}
                type="button"
                onClick={() => goToDay(dia.value)}
                className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all active:scale-95 ${
                  isToday
                    ? "brand-gradient text-navy shadow-sm"
                    : "bg-white text-slate-500 ring-1 ring-slate-200 hover:text-navy"
                }`}
              >
                {dia.label.slice(0, 3)}
                {isToday && <span className="ml-1.5 text-[9px] uppercase">· Hoy</span>}
              </button>
            );
          })}
        </nav>

        {!trainsToday && (
          <p className="mt-3 text-xs font-semibold text-slate-400">
            Hoy no tienes entreno asignado. Descansa bien.
          </p>
        )}
      </div>

      {/* Rutina por días */}
      <div className="flex flex-col gap-9">
        {entriesByDay.map(({ dia, items }) => {
          const isToday = dia.value === today;
          return (
            <section
              key={dia.value}
              id={`entreno-dia-${dia.value}`}
              className={`scroll-mt-28 ${
                isToday ? "-mx-3 rounded-[1.75rem] bg-orange/5 p-3 ring-1 ring-orange/20" : ""
              }`}
            >
              <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                    {isToday ? "Hoy toca" : `Día ${dia.value}`}
                  </p>

                  <h3 className="mt-1 font-display text-2xl font-extrabold capitalize text-navy">
                    {dia.label}
                  </h3>
                </div>

                <div className="rounded-full border border-orange/20 bg-orange/10 px-3 py-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange">
                    {items.length}{" "}
                    {items.length === 1 ? "ejercicio" : "ejercicios"}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {items.map((item, index) => (
                  <ExerciseLogItem
                    key={item.id}
                    clientId={client.id}
                    routineEntry={item}
                    position={index + 1}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {history.length > 0 && (
        <div className="mt-4 border-t border-slate-100 pt-8">
          <HistoryPanel
            title="Rutinas anteriores"
            entries={history}
            nameKey="nombre_rutina"
          />
        </div>
      )}
    </div>
  );
}
