import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    // Si la URL lleva #seccion (p. ej. "Método" → /#metodo), no subimos:
    // el Navbar se encarga de bajar hasta esa sección.
    if (hash) return

    // 'instant' evita que se vea el scroll subiendo si la web usa scroll suave
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null
}
