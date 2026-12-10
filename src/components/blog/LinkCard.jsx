/*
  Tarjeta de recurso externo.
  Si el enlace aún no existe (url vacía o "#"), se muestra como
  "Próximamente" en vez de un enlace que no lleva a ningún sitio.
*/
export default function LinkCard({ title, source, blurb, url }) {
  const pending = !url || url === '#'

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p
          className={`font-display font-bold transition-colors ${
            pending ? 'text-navy/70' : 'text-navy group-hover:text-orange-dark'
          }`}
        >
          {title}
        </p>

        {pending ? (
          <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Próximamente
          </span>
        ) : (
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange/10 text-orange transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:bg-orange group-hover:text-white"
          >
            ↗
          </span>
        )}
      </div>

      <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
        {source}
      </p>
      <p className={`mt-2 text-sm leading-6 ${pending ? 'text-slate-400' : 'text-navy-light'}`}>
        {blurb}
      </p>
    </>
  )

  if (pending) {
    return (
      <div className="flex h-full flex-col rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-5">
        {content}
      </div>
    )
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-orange-light hover:shadow-lg hover:shadow-slate-200/60"
    >
      {content}
      <span className="sr-only"> (se abre en una pestaña nueva)</span>
    </a>
  )
}
