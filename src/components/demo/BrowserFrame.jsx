/*
  Marco de navegador para enseñar pantallas de la app en la web.
  `url` es configurable; por defecto, el dominio real.
*/
export default function BrowserFrame({ children, compact = false, url = 'logicafit.com' }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 transition-shadow duration-500 hover:shadow-2xl hover:shadow-slate-300/50">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-surface-soft px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        <span className="ml-3 flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] text-text-secondary ring-1 ring-slate-200 sm:max-w-xs sm:flex-none">
          <svg className="h-3 w-3 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M6 11h12a1 1 0 011 1v8a1 1 0 01-1 1H6a1 1 0 01-1-1v-8a1 1 0 011-1z" />
          </svg>
          <span className="truncate">{url}</span>
        </span>
      </div>
      <div className={compact ? 'p-4' : 'p-6'}>{children}</div>
    </div>
  )
}
