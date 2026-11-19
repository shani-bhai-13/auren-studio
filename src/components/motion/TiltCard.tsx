import type { ElementType, HTMLAttributes } from 'react'
import { useTilt } from '../../hooks/useTilt'

type TiltCardProps = HTMLAttributes<HTMLElement> & { as?: ElementType; max?: number }

function TiltCard({ as: Tag = 'div', max = 6, className = '', children, ...rest }: TiltCardProps) {
  const ref = useTilt<HTMLElement>(max)
  return (
    <Tag ref={ref} className={`tilt ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  )
}

export default TiltCard
