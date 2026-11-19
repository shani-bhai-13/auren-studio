
import type { ReactNode } from 'react'
import Container from '../layout/Container'

type EditorialSectionProps = {
  index: string
  label: string
  title: string
  description?: string
  children?: ReactNode
  variant?: 'light' | 'dark' | 'stone'
}

function EditorialSection({
  index,
  label,
  title,
  description,
  children,
  variant = 'light',
}: EditorialSectionProps) {
  return (
    <section className={`editorial-section editorial-section--${variant}`}>
      <Container>
        <div className="editorial-section-meta">
          <span>{index}</span>
          <span>{label}</span>
        </div>

        <div className="editorial-section-content">
          <h2>{title}</h2>

          {description && <p>{description}</p>}
        </div>

        {children}
      </Container>
    </section>
  )
}

export default EditorialSection
