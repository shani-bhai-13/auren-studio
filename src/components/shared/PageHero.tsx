
import Container from '../layout/Container'

type PageHeroProps = {
  index: string
  eyebrow: string
  title: string
  accent: string
  description: string
}

function PageHero({
  index,
  eyebrow,
  title,
  accent,
  description,
}: PageHeroProps) {
  return (
    <section className={`inner-page-hero inner-page-hero--${index}`} data-page-index={index}>
      <div className="page-hero-orbit" aria-hidden="true"><span className="page-orbit-ring page-orbit-ring--one" /><span className="page-orbit-ring page-orbit-ring--two" /><span className="page-orbit-core" /><span className="page-orbit-satellite" /></div>
      <Container>
        <div className="inner-page-hero-meta">
          <span>{index} / AUREN STUDIO</span>
          <span>{eyebrow}</span>
        </div>

        <h1>
          {title}
          <br />
          <span>{accent}</span>
        </h1>

        <div className="inner-page-hero-bottom">
          <span className="inner-page-marker">DIGITAL EXPERIENCES, ENGINEERED.</span>
          <p>{description}</p>
        </div>
      </Container>
    </section>
  )
}

export default PageHero
