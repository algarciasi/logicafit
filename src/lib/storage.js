import { supabase } from './supabaseClient'

const BUCKET = 'progreso-fotos'

const MAX_BYTES = 10 * 1024 * 1024 // 10 MB
const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'image/heif': 'heif',
}

export async function uploadProgressPhoto(clientId, file, label) {
  if (!file) return { url: null, error: null }

  // Solo imágenes y con un tamaño razonable
  const ext = ALLOWED_TYPES[file.type]
  if (!ext) {
    return { url: null, error: { message: 'El archivo debe ser una imagen (JPG, PNG, WEBP o HEIC).' } }
  }
  if (file.size > MAX_BYTES) {
    return { url: null, error: { message: 'La imagen pesa más de 10 MB.' } }
  }

  // La extensión sale del tipo real del archivo, no del nombre
  const safeLabel = String(label || 'foto').replace(/[^a-z0-9_-]/gi, '')
  const path = `${clientId}/${safeLabel}-${Date.now()}.${ext}`

  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: false,
    cacheControl: '3600',
    contentType: file.type,
  })

  if (uploadError) return { url: null, error: uploadError }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return { url: data.publicUrl, error: null }
}
