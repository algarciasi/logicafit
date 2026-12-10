import { useState } from 'react'
import { updateClientPlanInfo, updateClientStatus, OBJETIVOS } from '../../lib/clients'
import { notify } from '../ui/Toast'

const FIELD =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-navy focus:border-orange focus:outline-none focus:ring-1 focus:ring-orange'
const LABEL = 'mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-slate-400'

// Sugerencias para "Tipo de plan" (los planes actuales de la web)
const PLAN_TYPES = ['Entrenamiento 1:1', 'A tu ritmo']

const STATUS_STYLES = {
  activo: 'bg-emerald-50 text-emerald-700',
  pausado: 'bg-amber-50 text-amber-700',
  de_baja: 'bg-slate-100 text-slate-600',
}

/* Días que faltan (positivo) o que han pasado (negativo) hasta una fecha YYYY-MM-DD */
function daysUntil(dateStr) {
  if (!dateStr) return null
  const [y, m, d] = String(dateStr).slice(0, 10).split('-').map(Number)
  if (!y || !m || !d) return null
  const target = new Date(y, m - 1, d)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((target - today) / 86400000)
}

/* Etiqueta que dice si una fecha está cerca, es hoy o ya pasó */
function DateChip({ dateStr, pastLabel }) {
  const days = daysUntil(dateStr)
  if (days === null) return null

  let text
  let style
  if (days < 0) {
    text = `${pastLabel} hace ${-days} ${days === -1 ? 'día' : 'días'}`
    style = 'bg-red-50 text-red-600'
  } else if (days === 0) {
    text = 'Hoy'
    style = 'bg-orange/10 text-orange-dark'
  } else if (days <= 7) {
    text = `En ${days} ${days === 1 ? 'día' : 'días'}`
    style = 'bg-amber-50 text-amber-700'
  } else {
    text = `En ${days} días`
    style = 'bg-slate-100 text-slate-500'
  }

  return (
    <span className={`mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${style}`}>
      {text}
    </span>
  )
}

export default function ClientPlanEditor({ client, onSaved }) {
  const [tipoPlan, setTipoPlan] = useState(client.tipo_plan || '')
  const [planVigenteHasta, setPlanVigenteHasta] = useState(client.plan_vigente_hasta || '')
  const [proximaRevision, setProximaRevision] = useState(client.proxima_revision || '')
  const [objetivo, setObjetivo] = useState(client.objetivo_entrenamiento || '')
  const [status, setStatus] = useState(client.status || 'activo')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)

    const { error } = await updateClientPlanInfo(client.id, {
      tipoPlan,
      planVigenteHasta,
      proximaRevision,
      objetivoEntrenamiento: objetivo,
    })

    if (error) {
      setSaving(false)
      notify('Error al guardar: ' + error.message, 'error')
      return
    }

    // Antes, si fallaba el cambio de estado no se avisaba
    if (status !== (client.status || 'activo')) {
      const { error: statusError } = await updateClientStatus(client.id, status)
      if (statusError) {
        setSaving(false)
        notify('Datos guardados, pero no se pudo cambiar el estado: ' + statusError.message, 'error')
        onSaved()
        return
      }
    }

    setSaving(false)
    notify('Datos del plan guardados')
    onSaved()
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-sm font-bold text-navy">Datos del plan</p>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Estado del cliente"
          className={`cursor-pointer rounded-full border-0 px-3 py-1.5 text-xs font-bold ${STATUS_STYLES[status] || STATUS_STYLES.activo}`}
        >
          <option value="activo">Activo</option>
          <option value="pausado">Pausado</option>
          <option value="de_baja">De baja</option>
        </select>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className={LABEL}>Objetivo</label>
          <select value={objetivo} onChange={(e) => setObjetivo(e.target.value)} className={FIELD}>
            <option value="">Sin definir</option>
            {OBJETIVOS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={LABEL}>Tipo de plan</label>
          <input
            type="text"
            list="plan-types"
            placeholder="ej. Entrenamiento 1:1"
            value={tipoPlan}
            onChange={(e) => setTipoPlan(e.target.value)}
            className={FIELD}
          />
          <datalist id="plan-types">
            {PLAN_TYPES.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </div>

        <div>
          <label className={LABEL}>Vigente hasta</label>
          <input
            type="date"
            value={planVigenteHasta}
            onChange={(e) => setPlanVigenteHasta(e.target.value)}
            className={FIELD}
          />
          <DateChip dateStr={planVigenteHasta} pastLabel="Caducó" />
        </div>

        <div>
          <label className={LABEL}>Próxima revisión</label>
          <input
            type="date"
            value={proximaRevision}
            onChange={(e) => setProximaRevision(e.target.value)}
            className={FIELD}
          />
          <DateChip dateStr={proximaRevision} pastLabel="Pendiente desde" />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="mt-5 rounded-full bg-orange px-5 py-2.5 text-xs font-bold text-white transition hover:bg-orange-dark disabled:opacity-60"
      >
        {saving ? 'Guardando…' : 'Guardar datos del plan'}
      </button>
    </div>
  )
}
