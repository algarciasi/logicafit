const AVATAR_COLORS = ['bg-navy', 'bg-orange', 'bg-sky-600', 'bg-emerald-600', 'bg-violet-600']

function initials(client) {
  const source = (client.full_name || client.email || '?').trim()
  const parts = source.split(/[\s@._-]+/).filter(Boolean)
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || '?'
}

/* El color sale del nombre: cada cliente tiene siempre el mismo */
function avatarColor(client) {
  const source = client.full_name || client.email || ''
  let hash = 0
  for (let i = 0; i < source.length; i++) hash = (hash * 31 + source.charCodeAt(i)) | 0
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

/* Círculo con las iniciales del cliente */
export default function ClientAvatar({ client, size = 'h-11 w-11 text-sm' }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-display font-extrabold text-white ${size} ${avatarColor(client)}`}
    >
      {initials(client)}
    </span>
  )
}
