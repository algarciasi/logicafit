import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthShell, { AuthButton, AuthError } from '../components/AuthShell'
import FloatingField from '../components/ui/FloatingField'
import StatusIcon from '../components/ui/StatusIcon'

const STRENGTH = [
  { label: 'Muy corta', color: 'bg-red-400' },
  { label: 'Débil', color: 'bg-red-400' },
  { label: 'Aceptable', color: 'bg-amber-400' },
  { label: 'Buena', color: 'bg-emerald-400' },
  { label: 'Fuerte', color: 'bg-emerald-500' },
]

function getStrength(password) {
  if (password.length < 6) return 0
  let score = 1
  if (password.length >= 10) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1
  return score
}

/* Barra de seguridad de la contraseña (4 segmentos) */
function PasswordStrength({ password }) {
  if (!password) {
    return <p className="mt-2 text-[11px] text-text-secondary">Mínimo 6 caracteres.</p>
  }

  const score = getStrength(password)
  const level = STRENGTH[score]

  return (
    <div className="mt-2.5" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <span key={step} className="h-1 overflow-hidden rounded-full bg-slate-200">
            <span
              className={`block h-full rounded-full transition-all duration-500 ease-out ${level.color}`}
              style={{ width: score >= step ? '100%' : '0%' }}
            />
          </span>
        ))}
      </div>
      <p className="mt-1.5 text-[11px] font-semibold text-text-secondary">
        {level.label}
        {score === 0 && ' · mínimo 6 caracteres'}
      </p>
    </div>
  )
}

export default function Signup() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [checkEmail, setCheckEmail] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { data, error: signUpError } = await signUp(email, password)

    setLoading(false)

    if (signUpError) {
      setError(signUpError.message)
      return
    }

    if (data.session) {
      navigate('/dashboard')
    } else {
      setCheckEmail(true)
    }
  }

  if (checkEmail) {
    return (
      <AuthShell eyebrow="Último paso" title="Revisa tu email">
        <div className="rounded-[2rem] bg-white p-8 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] ring-1 ring-slate-100/80">
          <StatusIcon status="ok" />
          <p className="mt-6 text-sm leading-6 text-text-secondary">
            Te hemos enviado un enlace de confirmación a{' '}
            <strong className="text-navy">{email}</strong>. Confírmalo para
            poder acceder a tu plan.
          </p>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Área de clientes"
      title="Crea tu cuenta"
      subtitle="Usa el email con el que contrataste tu plan."
      footer={
        <p className="text-sm font-medium text-slate-500">
          ¿Ya tienes cuenta?{' '}
          <Link
            to="/login"
            className="font-extrabold text-navy transition-colors hover:text-orange"
          >
            Inicia sesión
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <FloatingField
          label="Email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />

        <FloatingField
          label="Contraseña"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
        >
          <PasswordStrength password={password} />
        </FloatingField>

        {error && <AuthError key={error}>{error}</AuthError>}

        <div className="pt-3">
          <AuthButton loading={loading} loadingLabel="Creando cuenta…">
            Crear cuenta
          </AuthButton>
        </div>
      </form>
    </AuthShell>
  )
}
