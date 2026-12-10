import { useId, useState } from 'react'

function EyeIcon({ open }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
      <path
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
      {!open && (
        <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      )}
    </svg>
  )
}

/*
  Campo con etiqueta flotante. Si type="password" añade botón de mostrar/ocultar.
  Uso: <FloatingField label="Email" type="email" value={email} onChange={setEmail} />
*/
export default function FloatingField({
  label,
  type = 'text',
  value,
  onChange,
  children,
  ...rest
}) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'

  return (
    <div>
      <div className="relative">
        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          placeholder={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`peer w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 pb-2 pt-6 text-base font-medium text-navy placeholder-transparent transition-all focus:border-orange focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange/10 ${
            isPassword ? 'pr-12' : ''
          }`}
          {...rest}
        />
        <label
          htmlFor={id}
          className="pointer-events-none absolute left-4 top-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-placeholder-shown:normal-case peer-placeholder-shown:text-slate-400 peer-focus:top-2 peer-focus:text-[10px] peer-focus:font-extrabold peer-focus:uppercase peer-focus:text-orange"
        >
          {label}
        </label>

        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange/50"
          >
            <EyeIcon open={visible} />
          </button>
        )}
      </div>

      {children}
    </div>
  )
}