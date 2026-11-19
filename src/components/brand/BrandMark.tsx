type BrandMarkProps = { size?: number; className?: string }

/** Geometric "A" mark: two faceted strokes with a lime crossbar facet. Reads at 16px (favicon) up. */
function BrandMark({ size = 38, className = '' }: BrandMarkProps) {
  return (
    <svg
      className={`brand-symbol ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="48" height="48" rx="11" fill="#0d110e" />
      <path d="M24 7 9 41h9.2L24 26.6Z" fill="#c5f36a" />
      <path d="M24 7l15 34h-9.2L24 26.6Z" fill="#1fa86a" />
      <path d="M17.5 33.5h13l2.6 7.5H14.9Z" fill="#f2f0e9" opacity=".92" />
    </svg>
  )
}

export default BrandMark
