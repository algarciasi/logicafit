// src/pages/EliminarCuenta.jsx
//
// Página: https://logicafit.com/eliminar-cuenta
//
// Esta es la URL que se pega en Play Console → Contenido de la app →
// Seguridad de los datos → Eliminación de datos → "URL de solicitud de
// eliminación de cuenta".
//
// Debe ser pública: sin login, sin NativeOnly, sin geobloqueo.

import { useEffect } from "react";
import Reveal from "../components/ui/Reveal";

const ASUNTO = encodeURIComponent("Solicitud de eliminación de cuenta");
const CUERPO = encodeURIComponent(
  `Hola,

Solicito la eliminación de mi cuenta de Lógica Fit y de todos los datos asociados.

Correo con el que me registré:
`
);
const MAILTO = `mailto:tulogicafit@gmail.com?subject=${ASUNTO}&body=${CUERPO}`;

const PASOS = [
  "Inicia sesión y entra en tu panel.",
  "Abre el apartado de tu perfil.",
  "Pulsa «Eliminar cuenta» y confirma.",
];

const DATOS = [
  "Tu cuenta de acceso y tu correo electrónico.",
  "Tu perfil: nombre, edad, sexo, altura, peso, nivel y objetivos.",
  "Tus rutinas asignadas y todo tu historial de rutinas.",
  "Tus dietas asignadas y todo tu historial de dietas.",
  "Tus mediciones y registros de progreso.",
  "Tu conexión con Strava y las actividades importadas desde ella.",
];

function Seccion({ titulo, children }) {
  return (
    <Reveal as="section" className="mt-12 border-t border-navy/10 pt-10">
      <h2 className="text-2xl font-semibold text-navy">{titulo}</h2>
      {children}
    </Reveal>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M4 10.5l4 4 8-9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function EliminarCuenta() {
  useEffect(() => {
    document.title = "Eliminar tu cuenta | Lógica Fit";
  }, []);

  return (
    <main className="bg-white pt-24 pb-24">
      <div className="mx-auto max-w-2xl px-6">
        <Reveal as="h1" className="text-4xl font-semibold tracking-tight text-navy sm:text-5xl">
          Eliminar tu cuenta
        </Reveal>
        <Reveal as="p" delay={100} className="mt-6 text-[17px] leading-relaxed text-navy/80">
          Esta página explica cómo eliminar tu cuenta de Lógica Fit
          (aplicación <code className="text-[15px]">com.logicafit.app</code> y
          web logicafit.com) y qué ocurre con tus datos.
        </Reveal>

        {/* Desde la aplicación: pasos con línea de progreso */}
        <Reveal as="section" delay={150} className="mt-14 border-t border-navy/10 pt-10">
          <h2 className="text-2xl font-semibold text-navy">Desde la aplicación</h2>

          <ol className="relative mt-6 space-y-5">
            <span aria-hidden="true" className="absolute bottom-4 left-[15px] top-4 w-px bg-navy/10" />
            {PASOS.map((paso, i) => (
              <Reveal
                key={paso}
                as="li"
                direction="left"
                delay={250 + i * 130}
                className="relative flex items-center gap-4 text-[17px] leading-relaxed text-navy/80"
              >
                <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-white tabular-nums">
                  {i + 1}
                </span>
                {paso}
              </Reveal>
            ))}
          </ol>

          <p className="mt-6 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[17px] leading-relaxed text-red-700">
            <svg viewBox="0 0 20 20" fill="none" className="mt-1 h-4 w-4 shrink-0" aria-hidden="true">
              <path d="M10 6v5M10 14h.01M8.6 2.9L1.7 15a1.6 1.6 0 001.4 2.4h13.8a1.6 1.6 0 001.4-2.4L11.4 2.9a1.6 1.6 0 00-2.8 0z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            La acción es definitiva y no se puede deshacer.
          </p>
        </Reveal>

        <Seccion titulo="Por correo">
          <p className="mt-4 text-[17px] leading-relaxed text-navy/80">
            Si no puedes acceder a tu cuenta, escríbenos desde la dirección con
            la que te registraste. Verificaremos que la solicitud procede del
            titular antes de eliminar nada.
          </p>
          <a
            href={MAILTO}
            className="group mt-6 inline-flex min-h-12 items-center gap-3 rounded-xl bg-navy px-6 font-medium text-white transition-colors hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
              <path d="M2.5 5.5h15v9h-15zM2.5 5.5l7.5 6 7.5-6" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
            Solicitar la eliminación por correo
          </a>
          <p className="mt-4 text-[15px] text-navy/60">
            O escribe directamente a tulogicafit@gmail.com
          </p>
        </Seccion>

        <Seccion titulo="Qué datos se eliminan">
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {DATOS.map((dato, i) => (
              <Reveal
                key={dato}
                as="li"
                delay={i * 80}
                className="flex items-start gap-3 rounded-xl bg-navy/[0.03] p-4 text-[16px] leading-relaxed text-navy/80"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange/10 text-orange">
                  <CheckIcon />
                </span>
                {dato}
              </Reveal>
            ))}
          </ul>
        </Seccion>

        <Seccion titulo="Plazos">
          {/* Resumen visual de los plazos descritos abajo */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2" aria-hidden="true">
            <div className="rounded-2xl border border-navy/10 p-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy/50">Desde la aplicación</p>
              <p className="mt-2 font-display text-2xl font-extrabold text-navy">Inmediata</p>
            </div>
            <div className="rounded-2xl border border-navy/10 p-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy/50">Por correo</p>
              <p className="mt-2 font-display text-2xl font-extrabold text-navy">Máx. 30 días</p>
            </div>
          </div>

          <p className="mt-6 text-[17px] leading-relaxed text-navy/80">
            La eliminación desde la aplicación es inmediata. Las solicitudes por
            correo se atienden en un máximo de 30 días. Las copias de seguridad
            que puedan contener tus datos se sobrescriben dentro de ese mismo
            plazo.
          </p>
          <p className="mt-4 text-[17px] leading-relaxed text-navy/80">
            No conservamos ningún dato después de ese periodo, salvo la
            documentación de facturación que la normativa fiscal española nos
            obliga a mantener. Esa documentación queda bloqueada y no se usa
            para ninguna otra finalidad.
          </p>
        </Seccion>

        <Seccion titulo="Eliminar solo algunos datos">
          <p className="mt-4 text-[17px] leading-relaxed text-navy/80">
            Si prefieres mantener la cuenta pero borrar contenido concreto —por
            ejemplo tu historial de entrenamientos o tus datos de Strava—
            escríbenos indicando qué quieres eliminar. La desconexión de Strava
            puedes hacerla tú desde la pestaña Progreso: al desconectar se
            borran los tokens y las actividades importadas.
          </p>
        </Seccion>

        <p className="mt-12 border-t border-navy/10 pt-10 text-[17px] leading-relaxed text-navy/80">
          Más información sobre cómo tratamos tus datos en la{" "}
          <a
            href="/politica-privacidad"
            className="font-medium text-navy underline underline-offset-4"
          >
            Política de Privacidad
          </a>
          .
        </p>
      </div>
    </main>
  );
}
