/*
  Temporizador de descanso compartido por toda la app.
  Un único temporizador a la vez (como Hevy o Strong): si empiezas otro
  descanso, sustituye al anterior.

  Se guarda la hora de fin, no los segundos que quedan: si el móvil
  bloquea la pantalla o la pestaña se congela, al volver la cuenta sigue
  siendo correcta.
*/

const STORAGE_KEY = 'logicafit:rest-default'
let state = null // { endsAt, total, label }
const listeners = new Set()

const emit = () => listeners.forEach((l) => l())

export function subscribeRest(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getRestState() {
  return state
}

export function startRest(seconds, label = '') {
  const total = Math.max(5, Math.round(seconds))
  state = { endsAt: Date.now() + total * 1000, total, label }
  unlockAudio()
  emit()
}

export function addRest(seconds) {
  if (!state) return
  const remaining = Math.max(0, state.endsAt - Date.now())
  const next = Math.max(0, remaining + seconds * 1000)
  state = { ...state, endsAt: Date.now() + next, total: Math.max(state.total + seconds, 5) }
  emit()
}

export function stopRest() {
  state = null
  emit()
}

/* Descanso por defecto que elige el usuario (se recuerda en este móvil) */
export function getDefaultRest() {
  try {
    const n = Number(localStorage.getItem(STORAGE_KEY))
    return n > 0 ? n : 90
  } catch {
    return 90
  }
}

export function setDefaultRest(seconds) {
  try {
    localStorage.setItem(STORAGE_KEY, String(seconds))
  } catch {
    // sin almacenamiento: no pasa nada
  }
}

/* ----- Aviso al terminar: vibración + pitido corto ----- */

let audioCtx = null

// Los navegadores solo dejan sonar audio tras un toque del usuario:
// se "desbloquea" al empezar el descanso (que siempre es un toque).
function unlockAudio() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    if (!audioCtx) audioCtx = new Ctx()
    if (audioCtx.state === 'suspended') audioCtx.resume()
  } catch {
    audioCtx = null
  }
}

export function playRestDone() {
  try {
    navigator.vibrate?.([220, 120, 220])
  } catch {
    // algunos navegadores no vibran
  }
  if (!audioCtx) return
  try {
    const now = audioCtx.currentTime
    ;[0, 0.22].forEach((offset) => {
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = 'sine'
      osc.frequency.value = 880
      gain.gain.setValueAtTime(0.0001, now + offset)
      gain.gain.exponentialRampToValueAtTime(0.25, now + offset + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18)
      osc.connect(gain).connect(audioCtx.destination)
      osc.start(now + offset)
      osc.stop(now + offset + 0.2)
    })
  } catch {
    // sin audio
  }
}

/* 1RM estimado (fórmula de Epley). Orientativo; poco fiable por encima de ~10 reps */
export function estimate1RM(weight, reps) {
  const w = Number(String(weight).replace(',', '.'))
  const r = Number(reps)
  if (!(w > 0) || !(r > 0)) return null
  if (r === 1) return w
  return w * (1 + r / 30)
}
