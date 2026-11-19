
import type { HTMLAttributes } from 'react'

type SectionLabelProps = HTMLAttributes<HTMLDivElement> & {
  label: string
  detail?: string
}

function SectionLabel({
  label,
  detail,
  className = '',
  ...props
}: SectionLabelProps) {
  return (
    <div
      className={`section-label ${className}`.trim()}
      {...props}
    >
      <span>{label}</span>

      {detail && <span>{detail}</span>}
    </div>
  )
}

export default SectionLabel
