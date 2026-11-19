
import type { HTMLAttributes } from 'react'

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  size?: 'default' | 'narrow' | 'wide'
}

function Container({
  children,
  className = '',
  size = 'default',
  ...props
}: ContainerProps) {
  return (
    <div
      className={`container container--${size} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  )
}

export default Container
