import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { hideNativeSplash } from './lib/nativeSplash'

/*
  Las páginas se cargan por trozos. Si publicas una versión nueva mientras
  alguien tiene la web abierta, sus trozos antiguos ya no existen en el
  servidor y la navegación fallaría. Vite avisa con este evento: recargamos
  una vez para traer la versión nueva (sin bucles si el fallo persiste).
*/
const RELOAD_KEY = 'logicafit:reloaded-after-deploy'

// Si la página lleva un rato funcionando, el próximo despliegue puede
// volver a recargar
setTimeout(() => {
  try {
    sessionStorage.removeItem(RELOAD_KEY)
  } catch {
    // nada
  }
}, 15000)

window.addEventListener('vite:preloadError', (event) => {
  const KEY = RELOAD_KEY
  try {
    if (sessionStorage.getItem(KEY)) return
    sessionStorage.setItem(KEY, '1')
  } catch {
    // sin sessionStorage: recargamos igualmente una vez
  }
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Red de seguridad: si el usuario ya tiene sesión y no pasa por el Login,
// el splash nativo se quitaría igualmente. Es idempotente.
setTimeout(hideNativeSplash, 2500)
