
import { Link, useParams } from 'react-router-dom'
import Container from '../../components/layout/Container'
import { usePublishedContent } from '../../hooks/usePublishedContent'

const caseStudies = {
  nova: {
    number: '01',
    name: 'NOVA',
    category: 'DIGITAL COMMERCE',
    title: 'A more considered way to shop online.',
    description:
      'A concept commerce experience exploring how editorial storytelling and intuitive shopping can work together.',
    challenge:
      'Traditional product grids can make discovery feel repetitive. NOVA explores a more curated experience that gives products room to communicate their value.',
    solution:
      'A refined storefront concept with editorial product features, structured categories, clear product information, and a focused checkout journey.',
    features: [
      'Editorial product discovery',
      'Responsive product collections',
      'Product detail experience',
      'Shopping cart interaction concept',
    ],
    stack: ['React', 'TypeScript', 'CSS', 'Responsive UI'],
    visualClass: 'case-visual-nova',
  },
  pulse: {
    number: '02',
    name: 'PULSE',
    category: 'SAAS / ANALYTICS',
    title: 'Making complex information feel clear.',
    description:
      'A SaaS dashboard concept designed to turn operational data into a more understandable visual experience.',
    challenge:
      'Data-heavy interfaces can overwhelm users when information lacks hierarchy. PULSE explores a dashboard that makes key signals easier to understand.',
    solution:
      'A structured analytics interface concept featuring summary cards, visual data patterns, activity feeds, and a responsive navigation system.',
    features: [
      'Dashboard overview and metrics',
      'Interactive chart concepts',
      'Activity and reporting interface',
      'Responsive dashboard layouts',
    ],
    stack: ['React', 'TypeScript', 'Recharts', 'CSS'],
    visualClass: 'case-visual-pulse',
  },
  atelier: {
    number: '03',
    name: 'ATELIER',
    category: 'CREATIVE STUDIO',
    title: 'A digital presence with a point of view.',
    description:
      'A portfolio website concept for a creative studio, built around expressive typography and an editorial visual system.',
    challenge:
      'Creative brands need to communicate personality without sacrificing clarity. ATELIER explores a distinctive visual identity with a straightforward user journey.',
    solution:
      'An editorial website concept with immersive project presentation, deliberate typography, modular sections, and considered responsive behavior.',
    features: [
      'Editorial landing page',
      'Selected work presentation',
      'Studio profile and capabilities',
      'Responsive navigation experience',
    ],
    stack: ['React', 'TypeScript', 'CSS', 'Motion design'],
    visualClass: 'case-visual-atelier',
  },
}

function CaseStudyPage() {
  const { slug } = useParams()
  const { records, isLoading } = usePublishedContent('portfolio')
  const managedProject = records.find((item) => item.slug === slug)
  const legacySlug = slug === 'nova-commerce' ? 'nova' : slug === 'pulse-analytics' ? 'pulse' : slug === 'atelier-studio' ? 'atelier' : slug
  const project = legacySlug ? caseStudies[legacySlug as keyof typeof caseStudies] : undefined

  if (managedProject) {
    return (
      <article className="case-study-page">
        <section className="case-study-hero"><Container>
          <div className="case-study-meta"><span>PUBLISHED PROJECT</span><span>{managedProject.category || 'SELECTED WORK'}</span></div>
          <h1>{managedProject.title}<span>.</span></h1><p>{managedProject.summary}</p>
          <div className={`case-study-visual case-visual-nova${managedProject.imageUrl ? ' case-study-visual--image' : ''}`} style={managedProject.imageUrl ? { backgroundImage: `linear-gradient(180deg, rgba(10,12,10,.08), rgba(10,12,10,.58)), url("${managedProject.imageUrl.replace(/"/g, '')}")` } : undefined}><div className="case-visual-label">AUREN STUDIO — SELECTED WORK</div><div className="case-visual-center"><span>{managedProject.title}</span><span>{managedProject.category || 'Digital experience'}</span></div><div className="case-visual-index">PUBLISHED PROJECT</div></div>
          <p className="case-study-disclaimer">This project information was published from the AUREN Studio workspace in this browser.</p>
        </Container></section>
        <section className="case-study-details"><Container><div className="case-details-grid"><div><span className="section-label">PROJECT OVERVIEW</span><h2>About this project</h2><p>{managedProject.summary}</p></div><div><span className="section-label">TECHNOLOGY</span><h2>Built with</h2><div className="case-stack">{managedProject.technologies.map((item) => <span key={item}>{item}</span>)}</div>{managedProject.url && <a className="text-link" href={managedProject.url} target="_blank" rel="noreferrer">Visit project <span aria-hidden="true">↗</span></a>}</div></div></Container></section>
        <section className="case-study-next"><Container><span className="section-label">WHAT'S NEXT?</span><h2>Have a challenge of your own?</h2><Link to="/contact" className="button button-primary button-lg">Start a conversation <span aria-hidden="true">↗</span></Link><Link to="/work" className="case-back-link">← Back to selected work</Link></Container></section>
      </article>
    )
  }

  if (!project) {
    if (isLoading) return <Container><section className="detail-not-found"><span className="section-label">LOADING PROJECT</span><h1>Loading project details…</h1></section></Container>
    return (
      <Container>
        <section className="detail-not-found">
          <span className="section-label">PROJECT NOT FOUND</span>
          <h1>This project doesn't exist.</h1>
          <Link to="/work" className="text-link">
            Return to selected work <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </Container>
    )
  }

  return (
    <article className="case-study-page">
      <section className="case-study-hero">
        <Container>
          <div className="case-study-meta">
            <span>CONCEPT PROJECT / {project.number}</span>
            <span>{project.category}</span>
          </div>

          <h1>{project.name}<span>.</span></h1>
          <p>{project.description}</p>

          <div className={`case-study-visual ${project.visualClass}`}>
            <div className="case-visual-label">
              AUREN STUDIO — CONCEPT SERIES
            </div>
            <div className="case-visual-center">
              <span>{project.name}</span>
              <span>Digital experience concept</span>
            </div>
            <div className="case-visual-index">
              PROJECT {project.number}
            </div>
          </div>

          <p className="case-study-disclaimer">
            This is a fictional portfolio concept created to demonstrate
            design and development approaches. It is not a commissioned
            client project.
          </p>
        </Container>
      </section>

      <section className="case-study-story">
        <Container>
          <div className="case-story-grid">
            <span className="section-label">01 / THE CHALLENGE</span>
            <div>
              <h2>The problem worth solving.</h2>
              <p>{project.challenge}</p>
            </div>
          </div>

          <div className="case-story-grid">
            <span className="section-label">02 / THE SOLUTION</span>
            <div>
              <h2>Designed with intention.</h2>
              <p>{project.solution}</p>
            </div>
          </div>
        </Container>
      </section>

      <section className="case-study-details">
        <Container>
          <div className="case-details-grid">
            <div>
              <span className="section-label">03 / EXPERIENCE</span>
              <h2>Key features</h2>
              <ul className="detail-list">
                {project.features.map((feature, index) => (
                  <li key={feature}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <span className="section-label">04 / TECHNOLOGY</span>
              <h2>Built with</h2>
              <div className="case-stack">
                {project.stack.map((technology) => (
                  <span key={technology}>{technology}</span>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="case-study-next">
        <Container>
          <span className="section-label">WHAT'S NEXT?</span>
          <h2>Have a challenge of your own?</h2>
          <Link to="/contact" className="button button-primary button-lg">
            Start a conversation <span aria-hidden="true">↗</span>
          </Link>
          <Link to="/work" className="case-back-link">
            ← Back to selected work
          </Link>
        </Container>
      </section>
    </article>
  )
}

export default CaseStudyPage
