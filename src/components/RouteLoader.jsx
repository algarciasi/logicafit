/* Pantalla de carga de las rutas privadas mientras se comprueba la sesión */
export default function RouteLoader({ label = 'Cargando…' }) {
  return (
    <div role="status" className="flex min-h-[60vh] flex-col items-center justify-center gap-5">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-orange/20 motion-reduce:animate-none" />
        <img
          src="/brand/logo.png"
          alt=""
          aria-hidden="true"
          className="relative h-12 w-12 rounded-full object-cover shadow-lg"
        />
      </div>
      <p className="text-sm font-semibold text-text-secondary">{label}</p>
    </div>
  )
}
