import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isAdminEmail } from '../lib/adminConfig'

// isNativePlatform() es la comprobación fiable: window.Capacitor puede
// existir también en la web si algún módulo importa @capacitor/core.
const isNativeApp = () =>
  typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.())

const NAV_LINKS_WEB = [
  { href: '/#metodo', label: 'Método', type: 'anchor' },
  { to: '/planes', label: 'Planes', type: 'link' },
  { to: '/casos-reales', label: 'Casos reales', type: 'link' },
  { to: '/calculadoras', label: 'Calculadoras', type: 'link' },
  { to: '/aprende', label: 'Aprende', type: 'link' },
  { to: '/conoceme', label: 'Sobre mí', type: 'link' },
]

const NAV_LINKS_APP = [
  { to: '/calculadoras', label: 'Calculadoras', type: 'link' },
  { to: '/aprende', label: 'Aprende', type: 'link' },
  { to: '/conoceme', label: 'Sobre mí', type: 'link' },
]

const HERO_PAGES = ['/', '/plan-gratis', '/calculadoras', '/aprende', '/conoceme', '/planes', '/casos-reales', '/calculadora', '/calculadora-running']

// ¿Este enlace corresponde a la página actual? (Aprende también cubre /aprende/articulo)
const isActivePath = (pathname, to) =>
  to && (pathname === to || (to !== '/' && pathname.startsWith(`${to}/`)))

// Icono de regalo para el enlace al plan gratis
function GiftIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7m0 0H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7zm0 0h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
    </svg>
  )
}

export default function Navbar() {
  const { user, signOut } = useAuth()
  const isAdmin = isAdminEmail(user?.email)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()
  const isHeroPage = HERO_PAGES.includes(location.pathname)
  const native = isNativeApp()
  const NAV_LINKS = native ? NAV_LINKS_APP : NAV_LINKS_WEB

  const closeMenu = () => setOpen(false)

  const handleLogout = async () => {
    try {
      await signOut()
      closeMenu()
      navigate('/')
    } catch (error) {
      console.error('Error cerrando sesión:', error)
    }
  }

  // Enlaces a una sección de la Home (p. ej. "Método"): navegación interna
  // sin recargar la página; el scroll lo hace el efecto de abajo.
  const handleAnchorClick = (e, href) => {
    e.preventDefault()
    closeMenu()
    const [path, hash] = href.split('#')
    if (location.pathname === (path || '/') && location.hash === `#${hash}`) {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    navigate(`${path || '/'}#${hash}`)
  }

  // Al llegar con #seccion en la URL, baja hasta ella cuando ya está pintada
  useEffect(() => {
    if (!location.hash) return
    const id = decodeURIComponent(location.hash.slice(1))
    let tries = 0
    let timer = 0
    const tryScroll = () => {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else if (tries++ < 20) {
        timer = setTimeout(tryScroll, 50)
      }
    }
    // Pequeña espera: así va después de cualquier "volver arriba" al cambiar de página
    timer = setTimeout(tryScroll, 80)
    return () => clearTimeout(timer)
  }, [location.pathname, location.hash])

  // Cerrar el menú móvil al cambiar de página
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  // Cerrar el menú móvil con la tecla Escape
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    handleScroll() // por si la página ya carga con scroll
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const solid = scrolled || !isHeroPage

  const navBg = `bg-navy h-16 sm:h-auto ${
    solid
      ? 'sm:bg-surface/95 sm:backdrop-blur-md sm:shadow-sm sm:border-b sm:border-slate-100 sm:py-2'
      : 'sm:bg-transparent sm:py-5'
  }`

  const textColor = `text-white ${solid ? 'sm:text-navy' : 'sm:text-white'}`
  const linkColor = solid ? 'text-text-secondary hover:text-navy' : 'text-slate-200 hover:text-white'
  const activeColor = solid ? 'text-navy' : 'text-white'

  return (
    <header className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${navBg}`}>
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6 lg:px-8">

        <Link to="/" onClick={closeMenu} className="flex items-center gap-2 group relative z-50">
          <img src="/brand/logo.png" alt="Lógica Fit" className="h-9 w-9 rounded-full object-cover transition-transform duration-500 group-hover:rotate-12" />
          <span className={`font-display text-xl font-extrabold tracking-tight transition-colors ${textColor}`}>
            Lógica <span className="text-orange">Fit</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-[13px] font-bold uppercase tracking-wide">
          {NAV_LINKS.map((item) => {
            const active = item.type === 'link' && isActivePath(location.pathname, item.to)
            return (
              <div key={item.label} className="relative group">
                {item.type === 'anchor' ? (
                  <a
                    href={item.href}
                    onClick={(e) => handleAnchorClick(e, item.href)}
                    className={`transition-colors py-2 ${linkColor}`}
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`transition-colors py-2 ${active ? activeColor : linkColor}`}
                  >
                    {item.label}
                  </Link>
                )}
                {/* Subrayado: fijo en naranja en la página actual, al pasar el ratón en el resto */}
                <span
                  className={`absolute -bottom-1 left-0 h-[2px] transition-all duration-300 ${
                    active
                      ? 'w-full bg-orange'
                      : `w-0 group-hover:w-full ${solid ? 'bg-navy' : 'bg-white'}`
                  }`}
                />
              </div>
            )
          })}
        </nav>

        <div className="hidden md:flex items-center gap-5">
          {/* Regalo: plan gratis, destacado con brillo */}
          {!native && (
            <Link
              to="/plan-gratis"
              aria-current={location.pathname === '/plan-gratis' ? 'page' : undefined}
              className="nav-gift group relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border border-orange/60 bg-orange/10 px-3.5 py-2 text-[13px] font-extrabold uppercase tracking-wide text-orange transition-all hover:-translate-y-0.5 hover:bg-orange hover:text-navy"
            >
              <span className="nav-gift-icon inline-flex">
                <GiftIcon />
              </span>
              Regalo
              <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-orange opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-orange" />
              </span>
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin/clientes" className={`text-sm font-bold transition-colors ${textColor} hover:text-orange`}>
              Admin
            </Link>
          )}
          <Link to={user ? '/dashboard' : '/login'} className={`text-sm font-bold transition-colors ${textColor} hover:text-orange`}>
            {user ? 'Mi área' : 'Acceder'}
          </Link>

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className={`text-sm font-bold transition-colors ${textColor} hover:text-red-500`}
            >
              Salir
            </button>
          )}

          {!native && (
            <Link to="/planes" className="rounded-full bg-orange px-6 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-orange-dark hover:scale-105">
              Ver planes
            </Link>
          )}
        </div>

        {/* SECCIÓN MÓVIL (MI ÁREA + HAMBURGUESA Y MENÚ DESPLEGABLE) */}
        <div className="flex items-center gap-2 md:hidden relative">
          {!native && (
            <Link
              to="/plan-gratis"
              onClick={closeMenu}
              aria-label="Regalo: plan gratis"
              className="nav-gift relative z-50 flex h-10 w-10 items-center justify-center rounded-full border border-orange/60 bg-orange/15 text-orange transition-transform active:scale-95"
            >
              <span className="nav-gift-icon inline-flex">
                <GiftIcon className="h-5 w-5" />
              </span>
              <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-orange opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-orange" />
              </span>
            </Link>
          )}
          <Link
            to={user ? '/dashboard' : '/login'}
            onClick={closeMenu}
            className="rounded-full bg-orange px-4 py-2 text-xs font-bold text-white shadow-md transition-transform active:scale-95 relative z-50"
          >
            {user ? 'Mi área' : 'Acceder'}
          </Link>

          {/* Botón Hamburguesa */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            className="relative z-50 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors"
          >
            <div className="relative w-5 h-4">
              <span className={`absolute left-0 h-[2px] w-full bg-current transition-all duration-300 ${open ? 'top-2 rotate-45' : 'top-0'}`}></span>
              <span className={`absolute left-0 top-2 h-[2px] w-full bg-current transition-all duration-300 ${open ? 'opacity-0' : 'opacity-100'}`}></span>
              <span className={`absolute left-0 h-[2px] w-full bg-current transition-all duration-300 ${open ? 'top-2 -rotate-45' : 'top-4'}`}></span>
            </div>
          </button>

          {/* DROPDOWN: montaje condicional (evita el efecto fantasma en Android) */}
          {open && (
            <>
              {/* Fondo invisible que cubre toda la pantalla para cerrar el menú al hacer clic fuera */}
              <div
                className="fixed inset-0 z-40"
                onClick={closeMenu}
              ></div>

              {/* TARJETA FLOTANTE */}
              <div className="absolute right-0 top-full mt-4 z-50 flex w-56 flex-col rounded-3xl bg-navy p-5 shadow-2xl ring-1 ring-white/10 animate-fade-in-up origin-top-right">
                <nav className="flex flex-col">
                  {NAV_LINKS.map((item, index) => {
                    const num = String(index + 1).padStart(2, '0')
                    const active = item.type === 'link' && isActivePath(location.pathname, item.to)
                    const content = (
                      <>
                        <span className="text-orange font-mono text-[11px] font-bold tracking-widest">{num}</span>
                        <span className={`font-display text-xl font-extrabold tracking-tight ${active ? 'text-orange' : 'text-white'}`}>
                          {item.label}
                        </span>
                      </>
                    )
                    const rowClass = 'flex items-center gap-3 py-2.5 border-b border-white/5 active:translate-x-1 transition-transform'

                    return item.type === 'anchor' ? (
                      <a
                        key={item.label}
                        href={item.href}
                        onClick={(e) => handleAnchorClick(e, item.href)}
                        className={rowClass}
                      >
                        {content}
                      </a>
                    ) : (
                      <Link
                        key={item.label}
                        to={item.to}
                        onClick={closeMenu}
                        aria-current={active ? 'page' : undefined}
                        className={rowClass}
                      >
                        {content}
                      </Link>
                    )
                  })}

                  {isAdmin && (
                    <Link to="/admin/clientes" onClick={closeMenu} className="flex items-center gap-3 py-2.5 border-b border-white/5">
                      <span className="text-orange font-mono text-[11px] font-bold tracking-widest">••</span>
                      <span className="font-display text-xl font-extrabold text-white tracking-tight">Admin</span>
                    </Link>
                  )}
                </nav>

                {!native && (
                  <Link
                    to="/plan-gratis"
                    onClick={closeMenu}
                    className="brand-gradient mt-4 flex items-center gap-3 rounded-2xl px-4 py-3 text-navy shadow-lg active:scale-[0.98]"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy/10">
                      <GiftIcon className="h-5 w-5" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-[10px] font-extrabold uppercase tracking-widest">Regalo</span>
                      <span className="block font-display text-base font-extrabold">Tu plan gratis</span>
                    </span>
                  </Link>
                )}

                {user && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-5 w-full flex items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-center text-[11px] font-bold uppercase tracking-widest text-red-400 active:bg-red-500/20 transition-colors"
                  >
                    Cerrar sesión
                  </button>
                )}

                {!native && !user && (
                  <Link
                    to="/planes"
                    onClick={closeMenu}
                    className="mt-4 block w-full rounded-full bg-orange px-3 py-2.5 text-center text-[11px] font-bold uppercase tracking-widest text-white shadow-lg active:scale-[0.98]"
                  >
                    Ver planes
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
