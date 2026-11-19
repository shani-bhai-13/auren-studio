import { Link } from 'react-router-dom'
import PageHero from '../../components/shared/PageHero'
import Container from '../../components/layout/Container'
import { usePublishedContent } from '../../hooks/usePublishedContent'

const concepts = [
  { number: '01', name: 'NOVA', subtitle: 'Commerce, Reimagined.', category: 'E-COMMERCE EXPERIENCE', description: 'A contemporary commerce concept exploring a more considered and intuitive online shopping experience.', slug: 'nova-commerce', visual: 'portfolio-visual--nova', year: '2026' },
  { number: '02', name: 'PULSE', subtitle: 'Clarity in Every Metric.', category: 'SAAS / ANALYTICS', description: 'A business intelligence dashboard concept that brings essential data and insights into one clear workspace.', slug: 'pulse-analytics', visual: 'portfolio-visual--pulse', year: '2026' },
  { number: '03', name: 'ATELIER', subtitle: 'A Digital Creative Space.', category: 'CREATIVE PLATFORM', description: 'An editorial-led digital identity and platform concept for a contemporary creative studio.', slug: 'atelier-studio', visual: 'portfolio-visual--atelier', year: '2026' },
]

function WorkPage() {
  const { records, isLoading, error } = usePublishedContent('portfolio')
  const useManaged = records.length > 0
  return <>
    <PageHero index="03" eyebrow="SELECTED WORK" title="Ideas made" accent="visible." description="A collection of digital experiences and concept explorations. Published work added through the studio workspace appears here." />
    <section className="portfolio-page-section"><Container>
      <div className="portfolio-toolbar"><span>{useManaged ? `PUBLISHED WORK — ${records.length.toString().padStart(2, '0')}` : 'SELECTED CONCEPTS — 03'}</span><span>2026 / DIGITAL EXPLORATIONS</span></div>
      {isLoading && <p className="public-content-state">Loading published work…</p>}
      {error && <p className="public-content-state" role="status">{error} Showing the studio's built-in concepts instead.</p>}
      {!isLoading && <div className="portfolio-page-grid">
        {useManaged ? records.map((project, index) => <article className="portfolio-page-card" key={project.id}>
          <Link to={`/work/${project.slug}`} className={`portfolio-page-visual portfolio-visual--nova${project.imageUrl ? ' portfolio-page-visual--image' : ''}`} style={project.imageUrl ? { backgroundImage: `linear-gradient(180deg, rgba(10,12,10,.08), rgba(10,12,10,.58)), url("${project.imageUrl.replace(/"/g, '')}")` } : undefined} aria-label={`View ${project.title}`}>
            <div className="portfolio-visual-top"><span>{project.category || 'SELECTED PROJECT'}</span><span>{String(index + 1).padStart(2, '0')} / {String(records.length).padStart(2, '0')}</span></div>
            <div className="portfolio-visual-center"><span>{project.title}</span><small>{project.category || 'AUREN STUDIO'}</small></div><span className="portfolio-visual-arrow" aria-hidden="true">↗</span>
          </Link>
          <div className="portfolio-page-info"><div><span>{project.category || 'PROJECT'}</span><h2>{project.title}</h2><p>{project.summary}</p></div></div>
          <Link className="portfolio-detail-link" to={`/work/${project.slug}`}>Explore project <span aria-hidden="true">↗</span></Link>
        </article>) : concepts.map((project) => <article className="portfolio-page-card" key={project.number}>
          <Link to={`/work/${project.slug}`} className={`portfolio-page-visual ${project.visual}`} aria-label={`View ${project.name} concept`}>
            <div className="portfolio-visual-top"><span>{project.category}</span><span>{project.number} / 03</span></div><div className="portfolio-visual-center"><span>{project.name}</span><small>{project.subtitle}</small></div><span className="portfolio-visual-arrow" aria-hidden="true">↗</span>
          </Link>
          <div className="portfolio-page-info"><div><span>{project.number} / CONCEPT PROJECT</span><h2>{project.name}</h2><p>{project.description}</p></div><span className="portfolio-year">{project.year}</span></div>
          <Link className="portfolio-detail-link" to={`/work/${project.slug}`}>Explore project <span aria-hidden="true">↗</span></Link>
        </article>)}
      </div>}
      {!isLoading && useManaged && <p className="public-content-note">Showing published projects managed in this browser. Local records are not yet shared across devices.</p>}
    </Container></section>
  </>
}
export default WorkPage
