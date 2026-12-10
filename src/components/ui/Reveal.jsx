import { EASE_OUT, useInView, usePrefersReducedMotion } from '../../hooks/useMotion'

const OFFSETS = {
  up: 'translate3d(0, 28px, 0)',
  down: 'translate3d(0, -28px, 0)',
  left: 'translate3d(28px, 0, 0)',
  right: 'translate3d(-28px, 0, 0)',
  none: 'none',
}

/*
  Aparece con fundido + desplazamiento cuando entra en pantalla.
  Uso: <Reveal delay={150}>...</Reveal>
       <Reveal as="span" className="block">...</Reveal>
*/
export default function Reveal({
  as: Tag = 'div',
  children,
  delay = 0,
  direction = 'up',
  duration = 900,
  className = '',
  style,
  ...rest
}) {
  const [ref, inView] = useInView()
  const reduced = usePrefersReducedMotion()
  const visible = inView || reduced

  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : OFFSETS[direction],
        transition: reduced
          ? 'none'
          : `opacity ${duration}ms ${EASE_OUT} ${delay}ms, transform ${duration}ms ${EASE_OUT} ${delay}ms`,
      }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
