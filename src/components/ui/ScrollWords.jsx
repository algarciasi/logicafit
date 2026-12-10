import { usePrefersReducedMotion, useScrollProgress } from '../../hooks/useMotion'

/*
  Frase que se "enciende" palabra a palabra según haces scroll.
  Uso: <ScrollWords text="..." className="..." />
       <ScrollWords as="blockquote" text="..." />
*/
export default function ScrollWords({ text, as: Tag = 'p', className = '', dim = 0.16 }) {
  const reduced = usePrefersReducedMotion()
  const [ref, progress] = useScrollProgress({
    start: 0.9,
    end: 0.5,
    enabled: !reduced,
  })

  const words = text.split(' ')
  const total = words.length

  return (
    <Tag ref={ref} className={className}>
      {words.map((word, i) => {
        const local = Math.min(1, Math.max(0, progress * (total + 1) - i))
        return (
          <span
            key={`${word}-${i}`}
            style={{
              opacity: dim + (1 - dim) * local,
              transition: 'opacity 150ms linear',
            }}
          >
            {word}
            {i < total - 1 ? ' ' : ''}
          </span>
        )
      })}
    </Tag>
  )
}
