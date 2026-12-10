/*
  Estado vacío del área de cliente.
  Las pestañas siguen pasando un emoji en `icon` (🔍, 🏋️, 🍽️…); aquí lo
  traducimos a un icono de línea para que todo el panel tenga el mismo
  estilo. Si llega un emoji que no está en la lista, se muestra tal cual.
*/
const ICON_PATHS = {
  '🔍': 'M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z',
  '🏋️': 'M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11',
  '🍽️': 'M7 3v8m-2-8v4a2 2 0 004 0V3M7 11v10M17 3c-1.7 0-3 2.2-3 5s1.3 4 3 4v9',
  '🛒': 'M3 4h2l2.4 10.2a1 1 0 001 .8h9.2a1 1 0 001-.8L20 8H6.2M9 20h.01M17 20h.01',
  '🗓️': 'M8 3v3m8-3v3M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z',
  '📈': 'M3 17l6-6 4 4 8-8M15 7h6v6',
}

const WHATSAPP_URL =
  'https://wa.me/34678951544?text=Hola!%20Estaba%20revisando%20mi%20área%20de%20cliente%20y%20tengo%20una%20duda...'

export default function EmptyState({ icon, title, body }) {
  const path = ICON_PATHS[icon]

  return (
    <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-[2.5rem] bg-white px-6 py-16 text-center shadow-sm ring-1 ring-slate-100 animate-fade-in-up">
      {/* Halo decorativo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-orange/10 blur-3xl"
      />

      {/* Icono con anillo que "respira" */}
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl bg-orange/15 motion-safe:animate-ping [animation-duration:2.4s]"
        />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-orange/10 text-orange ring-1 ring-orange/20">
          {path ? (
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={path} />
            </svg>
          ) : (
            <span className="text-3xl" aria-hidden="true">{icon}</span>
          )}
        </div>
      </div>

      <h3 className="relative mt-6 font-display text-xl font-bold text-navy">{title}</h3>
      <p className="relative mt-3 max-w-xs text-sm font-medium leading-relaxed text-slate-500">
        {body}
      </p>

      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-green-500/20 transition-all hover:-translate-y-0.5 hover:bg-[#20b858] hover:shadow-lg active:scale-95"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 01-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 01-1.44-5.03c0-5.2 4.23-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 012.76 6.67c0 5.2-4.23 9.43-9.44 9.43zm8.02-17.46A11.26 11.26 0 0012.05.75C5.8.75.72 5.83.72 12.08c0 2 .52 3.95 1.51 5.66L.62 23.25l5.64-1.48a11.3 11.3 0 005.78 1.48h.01c6.25 0 11.33-5.08 11.33-11.33 0-3.03-1.18-5.88-3.31-8.02z" />
        </svg>
        Hablar con Alberto
      </a>
    </div>
  )
}
