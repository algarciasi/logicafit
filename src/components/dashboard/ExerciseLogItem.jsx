import { useEffect, useState } from "react";
import { addProgressEntry, getExerciseBest, listExerciseHistory } from "../../lib/progresoEjercicios";
import { estimate1RM, getDefaultRest, setDefaultRest, startRest } from "../../lib/restTimer";
import { notify } from "../ui/Toast";

const REST_OPTIONS = [60, 90, 120, 180];

const fmtRest = (s) => (s % 60 === 0 ? `${s / 60}'` : `${Math.floor(s / 60)}'${String(s % 60).padStart(2, "0")}`);

const fmtKg = (n) => Number(n).toLocaleString("es-ES", { maximumFractionDigits: 1 });

const formatShortDate = (iso) =>
  new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short" });

export default function ExerciseLogItem({ clientId, routineEntry, position }) {
  const [expanded, setExpanded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [lastSession, setLastSession] = useState(null); // { date, sets: [{serie, peso, reps}] }
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [best, setBest] = useState(null); // mejor peso histórico (récord)
  const [restSeconds, setRestSeconds] = useState(getDefaultRest);
  const [doneSets, setDoneSets] = useState({}); // series marcadas como hechas
  const [newRecord, setNewRecord] = useState(null);

  const repsObj = routineEntry.reps_objetivo ?? routineEntry.reps ?? "-";

  const seriesObj = routineEntry.series_objetivo ?? routineEntry.series ?? "-";

  const numSeries =
    Number.isFinite(Number(seriesObj)) && Number(seriesObj) > 0
      ? Number(seriesObj)
      : 1;

  const emptySets = () =>
    Array.from({ length: numSeries }, (_, index) => ({
      serie: index + 1,
      peso: "",
      reps: Number.isFinite(Number(repsObj)) ? String(repsObj) : "",
    }));

  const [sets, setSets] = useState(emptySets);

  const ejercicio = routineEntry.ejercicios || routineEntry.ejercicio || {};

  const ejercicioId = routineEntry.ejercicio_id ?? ejercicio.id ?? null;

  const nombre =
    ejercicio.nombre || routineEntry.nombre_ejercicio || "Ejercicio";

  const grupo = ejercicio.grupo_muscular || routineEntry.grupo_muscular || "";

  const equipo = ejercicio.equipo || routineEntry.equipo || "";

  const notas =
    routineEntry.notas_entrenador?.trim() || routineEntry.notas?.trim() || "";

  /*
    Mostramos posición visual consecutiva (01, 02, 03...)
    para que rutinas antiguas con orden 999 no queden feas.
  */
  const displayOrder = String(position ?? routineEntry.orden ?? 1).padStart(
    2,
    "0",
  );

  const videoUrl =
    ejercicio.video_url ||
    `https://www.youtube.com/results?search_query=${encodeURIComponent(
      `${nombre} tecnica ejercicio`,
    )}`;

  /*
    Al abrir el cuaderno cargamos la última sesión de este ejercicio
    para que el cliente vea qué levantó la vez anterior.
  */
  const loadLastSession = async () => {
    if (!clientId || !ejercicioId) {
      setHistoryLoaded(true);
      return;
    }

    const [{ entries }, bestResult] = await Promise.all([
      listExerciseHistory(clientId, ejercicioId, 20),
      getExerciseBest(clientId, ejercicioId),
    ]);
    setBest(bestResult.error ? null : bestResult.best);

    if (!entries || entries.length === 0) {
      setLastSession(null);
      setHistoryLoaded(true);
      return;
    }

    // La sesión más reciente = registros del mismo día que el último
    const lastDay = String(entries[0].created_at).slice(0, 10);
    const sessionSets = entries
      .filter((e) => String(e.created_at).slice(0, 10) === lastDay)
      .sort((a, b) => (Number(a.serie_numero) || 0) - (Number(b.serie_numero) || 0))
      .map((e) => ({ serie: e.serie_numero, peso: e.peso_kg, reps: e.reps }));

    setLastSession({ date: entries[0].created_at, sets: sessionSets });
    setHistoryLoaded(true);
  };

  useEffect(() => {
    if (expanded && !historyLoaded) loadLastSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded]);

  const handlePesoChange = (index, event) => {
    const value = event.target.value;

    if (value !== "") {
      const regex = /^\d*[.,]?\d{0,2}$/;
      if (!regex.test(value)) return;

      const numberValue = Number(value.replace(",", "."));
      if (numberValue > 999) return;
    }

    setSets((current) =>
      current.map((set, setIndex) =>
        setIndex === index ? { ...set, peso: value } : set,
      ),
    );
  };

  const handleRepsChange = (index, event) => {
    const value = event.target.value;

    if (value !== "") {
      const regex = /^\d+$/;
      if (!regex.test(value)) return;

      const numberValue = Number(value);
      if (numberValue < 0 || numberValue > 99) return;
    }

    setSets((current) =>
      current.map((set, setIndex) =>
        setIndex === index ? { ...set, reps: value } : set,
      ),
    );
  };

  // Copia los pesos de la sesión anterior en las series vacías
  const repeatLastSession = () => {
    if (!lastSession) return;
    setSets((current) =>
      current.map((set, index) => {
        const previous =
          lastSession.sets.find((s) => Number(s.serie) === set.serie) ||
          lastSession.sets[index];
        if (!previous || set.peso !== "") return set;
        return {
          ...set,
          peso: String(previous.peso ?? "").replace(".", ","),
          reps: previous.reps != null ? String(previous.reps) : set.reps,
        };
      }),
    );
  };

  // Marca una serie como hecha y arranca el descanso
  const completeSet = (index) => {
    const set = sets[index];
    const isDone = !!doneSets[set.serie];
    setDoneSets((d) => ({ ...d, [set.serie]: !isDone }));
    if (!isDone && index < sets.length - 1) startRest(restSeconds, nombre);
  };

  const chooseRest = (seconds) => {
    setRestSeconds(seconds);
    setDefaultRest(seconds);
  };

  /*
    Antes este botón solo mostraba "¡Series guardadas con éxito!" sin
    guardar nada en ningún sitio. Ahora guarda cada serie en
    progreso_ejercicios (lo que usa la gráfica de Rendimiento).
  */
  const handleSaveAll = async () => {
    // Series con peso y reps, o marcadas como hechas (ejercicios sin peso: dominadas, plancha…)
    const validSets = sets.filter(
      (set) => set.reps !== "" && (set.peso !== "" || doneSets[set.serie]),
    );

    if (validSets.length === 0) {
      notify("Rellena el peso y las reps de al menos una serie.", "error");
      return;
    }

    if (!clientId || !ejercicioId) {
      notify("No se pudo identificar el ejercicio. Escríbeme y lo reviso.", "error");
      return;
    }

    setSaving(true);

    const results = await Promise.all(
      validSets.map((set) =>
        addProgressEntry({
          clientId,
          ejercicioId,
          pesoKg: set.peso,
          reps: set.reps,
          serieNumero: set.serie,
        }),
      ),
    );

    setSaving(false);

    const failed = results.filter((r) => r.error);

    if (failed.length > 0) {
      console.error("Error guardando series:", failed[0].error);
      notify(
        failed.length === validSets.length
          ? "No se pudieron guardar las series: " + failed[0].error.message
          : `${validSets.length - failed.length} de ${validSets.length} series guardadas. Reinténtalo con el resto.`,
        "error",
      );
      return;
    }

    // ¿Récord? Comparamos el mejor peso de hoy con el mejor histórico
    const todayMax = Math.max(
      ...validSets.map((s) => Number(String(s.peso).replace(",", ".")) || 0),
    );
    if (best !== null && best > 0 && todayMax > best) {
      setNewRecord({ weight: todayMax, previous: best });
      setTimeout(() => setNewRecord(null), 6000);
      notify(`¡Nuevo récord en ${nombre}: ${fmtKg(todayMax)} kg! (antes ${fmtKg(best)} kg)`);
    } else {
      notify(
        `${validSets.length} ${validSets.length === 1 ? "serie guardada" : "series guardadas"} · ${nombre}`,
      );
    }
    if (best === null || todayMax > best) setBest(todayMax);
    setDoneSets({});

    // La próxima vez verá esta sesión como "la última vez"
    setLastSession({
      date: new Date().toISOString(),
      sets: validSets.map((s) => ({
        serie: s.serie,
        peso: Number(String(s.peso).replace(",", ".")),
        reps: Number(s.reps),
      })),
    });
    setSets(emptySets());
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
    setExpanded(false);
  };

  return (
    <article
      className={`overflow-hidden rounded-[1.5rem] border bg-white shadow-[0_6px_24px_rgba(15,23,42,0.045)] transition-all hover:shadow-[0_10px_30px_rgba(15,23,42,0.07)] ${
        justSaved ? "border-emerald-300 ring-2 ring-emerald-200" : "border-slate-200/80"
      }`}
    >
      {/* =====================================================
          CABECERA DEL EJERCICIO
      ====================================================== */}
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3 sm:gap-4">
          {/* Orden (✓ verde un momento tras guardar) */}
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors duration-300 sm:h-11 sm:w-11 ${
              justSaved ? "border-emerald-300 bg-emerald-50" : "border-orange/20 bg-orange/10"
            }`}
          >
            {justSaved ? (
              <svg className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <span className="font-display text-sm font-extrabold text-orange">
                {displayOrder}
              </span>
            )}
          </div>

          {/* Información principal */}
          <div className="min-w-0 flex-1">
            <a
              href={videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group block"
            >
              <div className="flex items-start gap-2">
                <h3 className="min-w-0 font-display text-[15px] font-extrabold leading-snug text-navy transition-colors group-hover:text-orange sm:text-base">
                  {nombre}
                </h3>

                <svg
                  className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 transition-colors group-hover:text-orange"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </a>

            {/* Meta: series, reps, grupo/equipo */}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-extrabold text-navy">
                {seriesObj} × {repsObj}
              </span>

              {(grupo || equipo) && (
                <span className="text-[11px] font-semibold text-slate-400">
                  {equipo || grupo}
                </span>
              )}
            </div>

            {/* Comentario del entrenador SIEMPRE visible */}
            {notas && (
              <div className="mt-3 border-l-2 border-orange/50 pl-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Indicaciones
                </p>

                <p className="mt-1 text-sm font-medium leading-5 text-slate-600">
                  {notas}
                </p>
              </div>
            )}
          </div>

          {/* Cuaderno */}
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            aria-label={
              expanded
                ? `Cerrar registro de ${nombre}`
                : `Registrar series de ${nombre}`
            }
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all active:scale-95 ${
              expanded
                ? "brand-gradient text-navy shadow-md"
                : "bg-slate-50 text-slate-400 ring-1 ring-slate-200/80 hover:bg-slate-100 hover:text-navy"
            }`}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Récord recién batido */}
      {newRecord && (
        <div className="mx-4 mb-4 flex animate-fade-in-up items-center gap-3 rounded-2xl bg-navy px-4 py-3 text-white sm:mx-5">
          <span className="brand-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-navy motion-safe:animate-bounce">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 21h8m-4-4v4m-5-17h10v5a5 5 0 01-10 0V4zM7 6H4a3 3 0 003 4m10-4h3a3 3 0 01-3 4" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="font-display text-sm font-extrabold">¡Nuevo récord!</p>
            <p className="text-xs text-white/70">
              {fmtKg(newRecord.weight)} kg · antes {fmtKg(newRecord.previous)} kg
            </p>
          </div>
        </div>
      )}

      {/* =====================================================
          REGISTRO DE SERIES
      ====================================================== */}
      {expanded && (
        <div className="animate-fade-in border-t border-slate-100 bg-slate-50/70 p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                Registrar series
              </p>

              <p className="mt-1 text-xs font-semibold text-slate-500">
                Introduce el peso realmente utilizado.
              </p>
            </div>

            <div className="shrink-0 rounded-lg bg-white px-2.5 py-1.5 ring-1 ring-slate-200">
              <span className="text-[11px] font-extrabold text-navy">
                Objetivo {seriesObj} × {repsObj}
              </span>
            </div>
          </div>

          {/* La última vez */}
          {!historyLoaded && (
            <div className="mb-4 h-12 animate-pulse rounded-xl bg-slate-200/60" aria-hidden="true" />
          )}

          {historyLoaded && lastSession && lastSession.sets.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-3.5 py-3 ring-1 ring-slate-200">
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                  La última vez · {formatShortDate(lastSession.date)}
                </p>
                <p className="mt-1 text-xs font-bold text-navy">
                  {lastSession.sets
                    .map((s) => `${String(s.peso).replace(".", ",")} kg × ${s.reps}`)
                    .join("  ·  ")}
                </p>
                {(() => {
                  // 1RM estimado (Epley) de la mejor serie de la última sesión
                  const e1rm = Math.max(
                    0,
                    ...lastSession.sets.map((s) => estimate1RM(s.peso, s.reps) || 0),
                  );
                  return (
                    <p className="mt-1 text-[10px] font-semibold text-slate-400">
                      {e1rm > 0 && <>1RM estimado ≈ {fmtKg(e1rm)} kg</>}
                      {e1rm > 0 && best > 0 && " · "}
                      {best > 0 && <>Récord: {fmtKg(best)} kg</>}
                    </p>
                  );
                })()}
              </div>
              <button
                type="button"
                onClick={repeatLastSession}
                className="shrink-0 rounded-lg bg-navy/5 px-3 py-1.5 text-[11px] font-extrabold text-navy transition hover:bg-navy hover:text-white"
              >
                Repetir pesos
              </button>
            </div>
          )}

          {/* Descanso entre series */}
          <div className="mb-4 rounded-2xl bg-navy p-3 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <svg className="h-4 w-4 text-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-white/70">
                Descanso
              </p>
            </div>
            <div className="flex gap-1 rounded-full bg-white/10 p-1">
              {REST_OPTIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => chooseRest(sec)}
                  aria-pressed={restSeconds === sec}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums transition-all ${
                    restSeconds === sec ? "brand-gradient text-navy shadow-sm" : "text-white/60 hover:text-white"
                  }`}
                >
                  {fmtRest(sec)}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => startRest(restSeconds, nombre)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 text-xs font-extrabold text-white transition hover:bg-white/15 active:scale-[0.98]"
          >
            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
            Empezar descanso de {fmtRest(restSeconds)}
          </button>
          <p className="mt-2 text-center text-[10px] font-medium text-white/50">
            O toca el número de cada serie al terminarla: se marca y el descanso arranca solo.
          </p>
          </div>

          <div className="mb-2 grid grid-cols-[42px_1fr_1fr] gap-2 px-1 sm:grid-cols-[56px_1fr_1fr] sm:gap-3">
            <div className="text-[10px] font-extrabold uppercase text-slate-400">
              #
            </div>
            <div className="text-[10px] font-extrabold uppercase text-slate-400">
              Kg
            </div>
            <div className="text-[10px] font-extrabold uppercase text-slate-400">
              Reps
            </div>
          </div>

          <div className="space-y-2">
            {sets.map((set, index) => {
              const filled = set.reps !== "";
              const done = !!doneSets[set.serie];
              return (
                <div
                  key={set.serie}
                  className="grid grid-cols-[42px_1fr_1fr] items-center gap-2 sm:grid-cols-[56px_1fr_1fr] sm:gap-3"
                >
                  {/* Toca el número al terminar la serie: se marca y empieza el descanso */}
                  <button
                    type="button"
                    disabled={!filled}
                    onClick={() => completeSet(index)}
                    aria-pressed={done}
                    aria-label={done ? `Serie ${set.serie} hecha` : `Marcar serie ${set.serie} como hecha y descansar`}
                    className={`flex h-10 items-center justify-center rounded-xl text-sm font-extrabold transition-all active:scale-90 ${
                      done
                        ? "bg-emerald-500 text-white shadow-sm"
                        : filled
                          ? "bg-white text-navy ring-2 ring-orange/50 hover:bg-orange/10"
                          : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {done ? (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      set.serie
                    )}
                  </button>

                  <input
                    type="text"
                    inputMode="decimal"
                    aria-label={`Peso serie ${set.serie}`}
                    placeholder="Ej. 20"
                    value={set.peso}
                    onChange={(event) => handlePesoChange(index, event)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-navy outline-none placeholder:font-medium placeholder:text-slate-300 focus:border-orange focus:ring-1 focus:ring-orange"
                  />

                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label={`Repeticiones serie ${set.serie}`}
                    placeholder={String(repsObj)}
                    value={set.reps}
                    onChange={(event) => handleRepsChange(index, event)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-navy outline-none placeholder:font-medium placeholder:text-slate-300 focus:border-orange focus:ring-1 focus:ring-orange"
                  />
                </div>
              );
            })}
          </div>


          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="brand-button mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-extrabold disabled:opacity-60"
          >
            {saving ? (
              <>
                <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
                  <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
                Guardando…
              </>
            ) : (
              <>
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                Guardar {numSeries > 1 ? "todas las series" : "serie"}
              </>
            )}
          </button>
        </div>
      )}
    </article>
  );
}
