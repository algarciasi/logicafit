import { useEffect, useId, useRef, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'

// En ilike "%" y "_" son comodines: se escapan para buscar el texto tal cual
const escapeLike = (text) => String(text).replace(/[\\%_]/g, (c) => `\\${c}`)

export default function FoodSearch({ onAdd }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [errored, setErrored] = useState(false)
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(0)
  const boxRef = useRef(null)
  const listId = useId()

  useEffect(() => {
    function handleClickOutside(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      return
    }
    setLoading(true)
    setErrored(false)
    let active = true

    const timeout = setTimeout(async () => {
      const { data, error } = await supabase
        .from('foods')
        .select('id, nombre, calorias, proteinas, carbos, grasas')
        .ilike('nombre', `%${escapeLike(query.trim())}%`)
        .order('nombre')
        .limit(8)

      // Si mientras tanto se ha escrito otra cosa, ignoramos esta respuesta
      if (!active) return

      if (error) {
        setErrored(true)
        setResults([])
      } else {
        setResults(data || [])
      }
      setHighlight(0)
      setLoading(false)
    }, 300)

    return () => {
      active = false
      clearTimeout(timeout)
    }
  }, [query])

  const handleAdd = (food) => {
    onAdd(food)
    setQuery('')
    setResults([])
    setOpen(false)
  }

  // Teclado: ↑ ↓ para moverse, Enter para añadir, Esc para cerrar
  const handleKeyDown = (e) => {
    if (!open || results.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlight((h) => (h + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight((h) => (h - 1 + results.length) % results.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      handleAdd(results[highlight])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const showList = open && query.trim().length >= 2

  return (
    <div ref={boxRef} className="relative">
      <svg
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
        <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>

      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="Buscar alimento… (ej: pollo, avena, arroz)"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm text-navy transition focus:border-orange focus:outline-none focus:ring-4 focus:ring-orange/10"
      />

      {loading && (
        <span
          aria-hidden="true"
          className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-slate-200 border-t-orange"
        />
      )}

      {showList && (
        <div
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1.5 w-full animate-fade-in-up overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60"
        >
          {loading && results.length === 0 && (
            <p className="px-4 py-3 text-xs text-text-secondary">Buscando…</p>
          )}

          {!loading && errored && (
            <p className="px-4 py-3 text-xs text-red-500">
              No se pudo conectar con la base de datos de alimentos.
            </p>
          )}

          {!loading && !errored && results.length === 0 && (
            <p className="px-4 py-3 text-xs text-text-secondary">
              Sin resultados para "{query}".
            </p>
          )}

          {results.map((food, i) => (
            <button
              key={food.id}
              type="button"
              role="option"
              aria-selected={i === highlight}
              onMouseEnter={() => setHighlight(i)}
              onClick={() => handleAdd(food)}
              className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition ${
                i === highlight ? 'bg-orange/5' : ''
              }`}
            >
              <span className="min-w-0">
                <span className={`block truncate ${i === highlight ? 'text-orange-dark' : 'text-navy'}`}>
                  {food.nombre}
                </span>
                <span className="block text-[10px] text-slate-400">
                  P {Math.round(food.proteinas)} · C {Math.round(food.carbos)} · G {Math.round(food.grasas)} (por 100 g)
                </span>
              </span>
              <span className="whitespace-nowrap text-[11px] font-semibold text-text-secondary">
                {food.calorias} kcal
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
