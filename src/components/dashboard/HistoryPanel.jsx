import { useState } from 'react'
import { generateHistorySnapshotPdf } from '../../lib/generateHistoryPdf'
import { notify } from '../ui/Toast'

const longDate = (iso) =>
  new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })

const shortDate = (iso) =>
  new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })

/*
  Historial de planes anteriores (rutinas o dietas) en el área de cliente.
  Acordeón con altura animada (grid-rows 0fr → 1fr) y descarga en PDF.
*/
export default function HistoryPanel({ title, entries, nameKey }) {
  const [open, setOpen] = useState(null)
  const [downloadingId, setDownloadingId] = useState(null)

  if (!entries || entries.length === 0) return null

  const handleDownload = async (h) => {
    setDownloadingId(h.id)
    try {
      await generateHistorySnapshotPdf({
        subtitle: title,
        nombre: h[nameKey],
        fecha: longDate(h.created_at),
        contenido: h.contenido,
      })
    } catch (err) {
      console.error('Error generando PDF del historial:', err)
      notify('No se pudo generar el PDF. Inténtalo de nuevo.', 'error')
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <div className="rounded-[1.5rem] border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">{title}</p>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-500">
          {entries.length}
        </span>
      </div>

      {/* Línea temporal */}
      <ol className="relative mt-4 space-y-2 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-px before:bg-slate-200">
        {entries.map((h) => {
          const isOpen = open === h.id
          return (
            <li key={h.id} className="relative pl-8">
              <span
                aria-hidden="true"
                className={`absolute left-[5px] top-4 h-3.5 w-3.5 rounded-full border-2 transition-colors ${
                  isOpen ? 'border-orange bg-orange' : 'border-slate-300 bg-white'
                }`}
              />

              <div
                className={`rounded-xl transition-colors ${
                  isOpen ? 'bg-slate-50 ring-1 ring-slate-200' : 'hover:bg-slate-50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : h.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 p-3 text-left"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-navy">{h[nameKey] || 'Sin nombre'}</p>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-400">{shortDate(h.created_at)}</p>
                  </div>
                  <svg
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-orange' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <div
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-3 pb-3">
                      <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg bg-white p-3 font-sans text-xs leading-5 text-slate-600 ring-1 ring-slate-100">
                        {h.contenido}
                      </pre>
                      <button
                        type="button"
                        onClick={() => handleDownload(h)}
                        disabled={downloadingId === h.id}
                        tabIndex={isOpen ? 0 : -1}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-2 text-[11px] font-bold text-white transition hover:bg-navy-light disabled:opacity-60"
                      >
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v12m0 0l-4-4m4 4l4-4M5 20h14" />
                        </svg>
                        {downloadingId === h.id ? 'Generando…' : 'Descargar PDF'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
