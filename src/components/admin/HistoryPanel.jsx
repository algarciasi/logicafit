import { useState } from 'react'
import { generateHistorySnapshotPdf } from '../../lib/generateHistoryPdf'
import { notify } from '../ui/Toast'
import ConfirmDeleteButton from './ConfirmDeleteButton'

const formatLongDate = (iso) =>
  new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })

// Nombre propuesto: "Dieta diciembre 2026"
const defaultName = (kindLabel) => {
  const now = new Date()
  const month = now.toLocaleDateString('es-ES', { month: 'long' })
  return `${kindLabel} ${month} ${now.getFullYear()}`
}

/*
  Panel de histórico compartido por dieta y rutina.
  Guarda una "foto" en texto del plan actual con un nombre, permite verla,
  descargarla en PDF y borrarla.
*/
export default function HistoryPanel({
  kindLabel, // "Dieta" | "Rutina"
  pdfSubtitle,
  placeholder,
  history,
  nameField, // 'nombre_dieta' | 'nombre_rutina'
  hasCurrent,
  buildContent,
  onSave, // async (nombre, contenido) => { error }
  onDelete, // async (id) => { error }
  onChange,
}) {
  const [naming, setNaming] = useState(false)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [openId, setOpenId] = useState(null)
  const [downloadingId, setDownloadingId] = useState(null)

  const lower = kindLabel.toLowerCase()

  const startNaming = () => {
    if (!hasCurrent) {
      notify(`No hay ${lower} asignada actualmente para guardar.`, 'error')
      return
    }
    setName(defaultName(kindLabel))
    setNaming(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const nombre = name.trim()
    if (!nombre) return

    setSaving(true)
    const { error } = await onSave(nombre, buildContent())
    setSaving(false)

    if (error) {
      notify('Error al guardar: ' + error.message, 'error')
      return
    }

    setNaming(false)
    notify(`"${nombre}" guardado en el histórico`)
    onChange()
  }

  const handleDelete = async (id) => {
    const { error } = await onDelete(id)
    if (error) {
      notify('Error al borrar: ' + error.message, 'error')
      return
    }
    notify('Histórico borrado')
    onChange()
  }

  const handleDownload = async (h) => {
    setDownloadingId(h.id)
    try {
      await generateHistorySnapshotPdf({
        subtitle: pdfSubtitle,
        nombre: h[nameField],
        fecha: formatLongDate(h.created_at),
        contenido: h.contenido,
      })
    } catch (err) {
      notify('No se pudo generar el PDF: ' + err.message, 'error')
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <div className="mt-5 rounded-2xl border border-slate-100 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-orange">Histórico</p>
          <p className="mt-0.5 font-display text-sm font-bold text-navy">
            {history.length} {history.length === 1 ? 'versión guardada' : 'versiones guardadas'}
          </p>
        </div>

        {!naming && (
          <button
            type="button"
            onClick={startNaming}
            className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-orange"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
            Guardar {lower} actual
          </button>
        )}
      </div>

      {/* Nombre del histórico (sustituye al prompt del navegador) */}
      {naming && (
        <form onSubmit={handleSave} className="mt-4 animate-fade-in-up rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100">
          <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Nombre para este histórico
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={placeholder}
              maxLength={120}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold text-navy outline-none focus:border-orange focus:ring-1 focus:ring-orange"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving || !name.trim()}
                className="flex-1 rounded-xl bg-orange px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-orange-dark disabled:opacity-50 sm:flex-none"
              >
                {saving ? 'Guardando…' : 'Guardar'}
              </button>
              <button
                type="button"
                onClick={() => setNaming(false)}
                className="rounded-xl px-3 py-2.5 text-xs font-bold text-slate-400 hover:text-navy"
              >
                Cancelar
              </button>
            </div>
          </div>
        </form>
      )}

      {history.length > 0 && (
        <ul className="mt-4 space-y-2">
          {history.map((h) => {
            const isOpen = openId === h.id
            return (
              <li key={h.id} className="overflow-hidden rounded-xl border border-slate-100 transition-colors hover:border-slate-200">
                <div className="flex items-center gap-2 p-3">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : h.id)}
                    aria-expanded={isOpen}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-all duration-300 ${
                        isOpen ? 'rotate-45 bg-orange text-white' : 'bg-slate-100 text-navy'
                      }`}
                      aria-hidden="true"
                    >
                      +
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-navy">{h[nameField]}</span>
                      <span className="block text-[11px] text-text-secondary">{formatLongDate(h.created_at)}</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownload(h)}
                    disabled={downloadingId === h.id}
                    title="Descargar PDF"
                    aria-label={`Descargar PDF de ${h[nameField]}`}
                    className="flex h-8 items-center gap-1.5 rounded-lg bg-white px-2.5 text-[11px] font-bold text-navy ring-1 ring-slate-200 transition hover:ring-navy disabled:opacity-50"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    <span className="hidden sm:inline">{downloadingId === h.id ? 'Generando…' : 'PDF'}</span>
                  </button>

                  <ConfirmDeleteButton
                    label={h[nameField]}
                    title="Borrar este histórico"
                    onConfirm={() => handleDelete(h.id)}
                  />
                </div>

                <div className={`grid transition-all duration-300 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="overflow-hidden">
                    <pre className="mx-3 mb-3 whitespace-pre-wrap rounded-lg bg-surface-soft p-3 font-sans text-xs leading-5 text-navy-light">
                      {h.contenido}
                    </pre>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
