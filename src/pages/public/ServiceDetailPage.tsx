
import { Link, useParams } from 'react-router-dom'
import Container from '../../components/layout/Container'
import PageHero from '../../components/shared/PageHero'
import { usePublishedContent } from '../../hooks/usePublishedContent'

const serviceDetails: Record<
  string,
  {
    number: string
    title: string
    accent: string
    description: string
    overview: string
    deliverables: string[]
    approach: string[]
  }
> = {
  'digital-product-development': {
    number: '01',
    title: 'Digital products,',
    accent: 'built with purpose.',
    description:
      'Thoughtful digital products designed around real user needs, clear business goals, and dependable engineering.',
    overview:
      'From early product thinking to a polished web application, this service brings interface, architecture, and implementation together.',
    deliverables: [
      'Product discovery and scope definition',
      'Application structure and user flows',
      'Responsive interface development',
      'API and data integration',
      'Testing and deployment preparation',
    ],
    approach: [
      'Understand the problem and intended users',
      'Define the product experience and scope',
      'Build the interface and application logic',
      'Validate, refine, and prepare for delivery',
    ],
  },
  'ui-ux-design': {
    number: '02',
    title: 'Interfaces,',
    accent: 'designed to connect.',
    description:
      'Clear, intuitive digital experiences that balance visual character with usability and purpose.',
    overview:
      'A strong interface should feel natural to use and distinctive to remember. The process connects information architecture, visual systems, and interaction design.',
    deliverables: [
      'Information architecture',
      'User journeys and wireframes',
      'Visual direction and design systems',
      'Responsive interface layouts',
      'Interaction and usability refinement',
    ],
    approach: [
      'Understand the audience and context',
      'Map the experience and content hierarchy',
      'Establish visual language and components',
      'Refine layouts across screen sizes',
    ],
  },
  'frontend-engineering': {
    number: '03',
    title: 'Frontend,',
    accent: 'engineered precisely.',
    description:
      'High-quality web interfaces built with modern frameworks, maintainable code, and attention to every interaction.',
    overview:
      'Frontend engineering turns a design into a responsive, accessible, and performant experience. The focus is on reliable components and clean application structure.',
    deliverables: [
      'React and TypeScript implementation',
      'Responsive component systems',
      'API integration and state management',
      'Accessibility and interaction states',
      'Performance and production checks',
    ],
    approach: [
      'Review requirements and design references',
      'Plan components and application structure',
      'Implement responsive interfaces',
      'Test interactions and optimize performance',
    ],
  },
  'full-stack-development': {
    number: '04',
    title: 'Creative web,',
    accent: 'with a distinct identity.',
    description: 'Image-led websites, distinctive visual direction and interactive frontend experiences.',
    overview: 'A strong website should communicate a brand clearly and feel memorable. This concept service focuses on the visual language, frontend layout and interactions.',
    deliverables: ['Creative landing pages', 'Visual direction', 'Responsive layouts', 'Interactive frontend details', 'Polished presentation'],
    approach: ['Explore visual direction', 'Build a responsive structure', 'Implement frontend interactions', 'Refine and review across screen sizes'],
  },
}

function ServiceDetailPage() {
  const { slug } = useParams()
  const { records, isLoading } = usePublishedContent('service')
  const managedService = records.find((item) => item.slug === slug)
  const service = slug ? serviceDetails[slug] : undefined

  if (managedService) {
    return <>
      <PageHero index="01" eyebrow="SERVICE / AUREN STUDIO" title={managedService.title} accent="" description={managedService.summary} />
      <section className="detail-content-section"><Container>{managedService.imageUrl && <img className="service-detail-hero-image" src={managedService.imageUrl} alt={`${managedService.title} visual`} loading="lazy" />}<div className="detail-columns"><div className="detail-column"><span className="section-label">CAPABILITIES</span><h2>Technologies & focus</h2><ul className="detail-list">{managedService.technologies.map((item, index) => <li key={item}><span>{String(index + 1).padStart(2, '0')}</span>{item}</li>)}</ul></div><div className="detail-column detail-column-dark"><span className="section-label">NEXT STEP</span><h2>Let's discuss your project.</h2><p>{managedService.summary}</p><Link to="/contact" className="text-link">Discuss a project <span aria-hidden="true">↗</span></Link></div></div></Container></section>
      <section className="detail-bottom-cta"><Container><span className="section-label">HAVE A PROJECT IN MIND?</span><h2>Let's make something meaningful.</h2><Link to="/contact" className="button button-primary button-lg">Start a conversation <span aria-hidden="true">↗</span></Link></Container></section>
    </>
  }

  if (!service) {
    if (isLoading) return <Container><section className="detail-not-found"><span className="section-label">LOADING SERVICE</span><h1>Loading service details…</h1></section></Container>
    return (
      <Container>
        <section className="detail-not-found">
          <span className="section-label">SERVICE NOT FOUND</span>
          <h1>This service doesn't exist.</h1>
          <Link to="/services" className="text-link">
            Explore all services <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </Container>
    )
  }

  return (
    <>
      <PageHero
        index={service.number}
        eyebrow="SERVICE / AUREN STUDIO"
        title={service.title}
        accent={service.accent}
        description={service.description}
      />

      <section className="detail-overview-section">
        <Container>
          <div className="detail-overview-grid">
            <span className="section-label">THE THINKING</span>
            <div>
              <h2>{service.overview}</h2>
              <Link to="/contact" className="text-link">
                Discuss a project <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <section className="detail-content-section">
        <Container>
          <div className="detail-columns">
            <div className="detail-column">
              <span className="section-label">WHAT IT INCLUDES</span>
              <h2>Key deliverables</h2>
              <ul className="detail-list">
                {service.deliverables.map((item, index) => (
                  <li key={item}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="detail-column detail-column-dark">
              <span className="section-label">HOW IT WORKS</span>
              <h2>A considered approach</h2>
              <ul className="detail-list">
                {service.approach.map((item, index) => (
                  <li key={item}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section className="detail-bottom-cta">
        <Container>
          <span className="section-label">HAVE A PROJECT IN MIND?</span>
          <h2>Let's make something meaningful.</h2>
          <Link to="/contact" className="button button-primary button-lg">
            Start a conversation <span aria-hidden="true">↗</span>
          </Link>
        </Container>
      </section>
    </>
  )
}

export default ServiceDetailPage
