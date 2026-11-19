import type { CSSProperties, ElementType, ReactNode } from 'react'
import { useInView } from '../../hooks/useInView'

type RevealProps = {
  as?: ElementType
  className?: string
  /** ms delay, for staggering siblings */
  delay?: number
  variant?: 'up' | 'fade' | 'scale'
  children: ReactNode
}

/** Scroll-reveal wrapper. CSS (scenes.css) handles the motion and disables it for reduced motion. */
function Reveal({ as: Tag = 'div', className = '', delay = 0, variant = 'up', children }: RevealProps) {
  const [ref, inView] = useInView<HTMLElement>(0.12, true)
  return (
    <Tag
      ref={ref}
      className={`reveal reveal--${variant}${inView ? ' is-in' : ''} ${className}`.trim()}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}

export default Reveal
