import { supabase } from './supabaseClient'

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)

// De dónde viene la visita: ?src=instagram o ?utm_source=... en el enlace
export function getVisitSource() {
  try {
    const params = new URLSearchParams(window.location.search)
    const src = params.get('src') || params.get('utm_source') || ''
    return src.trim().toLowerCase().slice(0, 80) || null
  } catch {
    return null
  }
}

/*
  Registra una descarga del plan gratuito. Sin .select(): los visitantes
  pueden escribir en la tabla pero no leerla (solo el admin la lee).
  El email solo se guarda si la persona ha dado su consentimiento.
*/
export async function registerFreePlanDownload({ plan, nombre, email, aceptaContacto }) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  const consent = Boolean(aceptaContacto && cleanEmail && isEmail(cleanEmail))
  const { error } = await supabase.from('descargas_plan').insert({
    plan,
    nombre: String(nombre || '').trim().slice(0, 80) || null,
    email: consent ? cleanEmail.slice(0, 160) : null,
    acepta_contacto: consent,
    origen: getVisitSource(),
  })
  return { error }
}

// Número total de descargas (sin datos personales) para la página pública
export async function getPublicDownloadCount() {
  const { data, error } = await supabase.rpc('contador_descargas_plan')
  if (error) return { count: null, error }
  return { count: Number(data) || 0, error: null }
}

/* ---------- Admin ---------- */

export async function listFreePlanDownloads() {
  const { data, error } = await supabase
    .from('descargas_plan')
    .select('id, plan, nombre, email, acepta_contacto, origen, created_at')
    .order('created_at', { ascending: false })
    .limit(1000)
  return { downloads: data || [], error }
}
