import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import CountUp from "./ui/CountUp";
import {
  EASE_OUT,
  useMediaQuery,
  usePrefersReducedMotion,
} from "../hooks/useMotion";

export default function Hero() {
  const [mounted, setMounted] = useState(false);
  const reduced = usePrefersReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 640px)");
  const parallaxRef = useRef(null);

  // Arranca la animación de entrada en el primer frame
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Parallax de la foto (solo desktop, sin re-renders: se escribe en el DOM)
  useEffect(() => {
    const el = parallaxRef.current;
    if (!el) return;

    if (!isDesktop || reduced) {
      el.style.transform = "";
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (y > window.innerHeight * 1.2) return;
      el.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [isDesktop, reduced]);

  const show = mounted || reduced;

  // Fundido + subida, escalonado por delay
  const enter = (delay, distance = 24) => ({
    opacity: show ? 1 : 0,
    transform: show ? "none" : `translate3d(0, ${distance}px, 0)`,
    transition: reduced
      ? "none"
      : `opacity 900ms ${EASE_OUT} ${delay}ms, transform 900ms ${EASE_OUT} ${delay}ms`,
  });

  // Línea del titular que sube desde detrás de una máscara
  const line = (delay) => ({
    transform: show ? "none" : "translate3d(0, 110%, 0)",
    transition: reduced ? "none" : `transform 1100ms ${EASE_OUT} ${delay}ms`,
  });

  return (
    <section className="relative overflow-hidden bg-navy">
      {/* =====================================================
          IMAGEN

          MOBILE:
          Imagen independiente arriba (sin parallax).

          DESKTOP:
          La imagen pasa a ser fondo del hero, con zoom
          de entrada y parallax suave al hacer scroll.
      ====================================================== */}
      <div className="relative h-[48vh] min-h-[340px] w-full sm:absolute sm:inset-0 sm:h-full sm:min-h-0">
        <div ref={parallaxRef} className="h-full w-full sm:will-change-transform">
          <img
            src="/brand/alberto-gym.jpg"
            alt="Alberto García, entrenador personal Lógica Fit"
            fetchPriority="high"
            className="
              h-full
              w-full
              object-cover
              object-[74%_0%]
              sm:object-[68%_18%]
            "
            style={{
              transform: `scale(${show ? 1.08 : 1.16})`,
              transition: reduced ? "none" : `transform 2400ms ${EASE_OUT}`,
            }}
          />
        </div>

        {/* Mobile: integración de la foto con el bloque navy */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-navy to-transparent sm:hidden" />

        {/* Desktop: overlay general muy ligero */}
        <div className="absolute inset-0 hidden bg-navy/15 sm:block" />

        {/* Desktop: oscurecimiento solo en la zona del texto */}
        <div className="absolute inset-0 hidden bg-gradient-to-r from-navy/95 via-navy/55 via-[42%] to-transparent to-[74%] sm:block" />
      </div>

      {/* =====================================================
          CONTENIDO
      ====================================================== */}
      <div className="relative z-10 bg-navy px-6 pb-14 pt-8 sm:flex sm:min-h-[760px] sm:items-center sm:bg-transparent sm:pb-20 sm:pt-32 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <div className="max-w-[760px]">
            {/* Eyebrow */}
            <p
              className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-orange sm:text-sm"
              style={enter(100, 12)}
            >
              <span
                aria-hidden="true"
                className="h-px bg-orange"
                style={{
                  width: show ? 32 : 0,
                  transition: reduced ? "none" : `width 900ms ${EASE_OUT} 300ms`,
                }}
              />
              Entrenamiento personal online
            </p>

            {/* Titular: cada línea sale de detrás de una máscara */}
            <h1 className="mt-5 font-display text-[3.25rem] font-extrabold leading-[0.95] tracking-[-0.045em] text-white sm:text-6xl lg:text-[5.3rem]">
              <span className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
                <span className="inline-block" style={line(200)}>
                  Entrena con lógica.
                </span>
              </span>
              <span className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
                <span className="brand-gradient-text inline-block" style={line(340)}>
                  Progresa de verdad.
                </span>
              </span>
            </h1>

            {/* Descripción */}
            <p
              className="mt-7 max-w-2xl text-lg font-medium leading-relaxed text-slate-200 sm:text-xl"
              style={enter(600)}
            >
              Entrenamiento y nutrición personalizados para personas que quieren
              mejorar de verdad sin vivir para el gimnasio.
            </p>

            {/* CTA */}
            <div
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
              style={enter(750)}
            >
              <Link
                to="/planes"
                className="brand-button group inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-8 text-sm font-extrabold"
              >
                Quiero empezar
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>

              <Link
                to="/conoceme"
                className="inline-flex min-h-14 items-center justify-center rounded-full border border-white/20 bg-white/5 px-8 text-sm font-bold text-white backdrop-blur-sm transition duration-300 hover:border-white/40 hover:bg-white/10"
              >
                Conocer mi método
              </Link>
            </div>

            {/* Datos de confianza */}
            <div
              className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/15 pt-7"
              style={enter(900)}
            >
              <div>
                <p className="text-2xl font-extrabold text-white">
                  <CountUp to={20} prefix="+" suffix=" años" delay={900} />
                </p>
                <p className="mt-1 text-sm text-slate-300">
                  entrenando y aprendiendo
                </p>
              </div>

              <div className="hidden h-10 w-px bg-white/15 sm:block" />

              <div>
                <p className="text-2xl font-extrabold text-white">
                  <CountUp to={100} suffix=" %" delay={1000} />
                </p>
                <p className="mt-1 text-sm text-slate-300">adaptado a ti</p>
              </div>

              <div className="hidden h-10 w-px bg-white/15 sm:block" />

              <div>
                <p className="text-2xl font-extrabold text-white">1 a 1</p>
                <p className="mt-1 text-sm text-slate-300">
                  seguimiento conmigo
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Indicador de scroll (solo desktop grande) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex"
        style={enter(1400, 0)}
      >
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/50">
          Desliza
        </span>
        <span className="relative h-10 w-px overflow-hidden bg-white/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-bounce bg-orange" />
        </span>
      </div>
    </section>
  );
}
  