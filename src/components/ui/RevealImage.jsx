import { EASE_OUT, useInView, usePrefersReducedMotion } from '../../hooks/useMotion'

/* Imagen que se descubre con un zoom suave al entrar en pantalla */
export default function RevealImage({ src, alt, className = '', loading = 'lazy' }) {
  const [ref, inView] = useInView({ threshold: 0.25 })
  const reduced = usePrefersReducedMotion()
  const visible = inView || reduced

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading={loading}
      className={className}
      style={{
        transform: `scale(${visible ? 1 : 1.12})`,
        transition: reduced ? 'none' : `transform 1800ms ${EASE_OUT}`,
      }}
    />
  )
}
