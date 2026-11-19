import { Link } from 'react-router-dom'
import PageHero from '../../components/shared/PageHero'
import Container from '../../components/layout/Container'
import { usePublishedContent } from '../../hooks/usePublishedContent'

const defaults = [
  { number: '01', title: 'Digital Product Interfaces', description: 'We translate product ideas into clear, polished frontend experiences and interactive prototypes.', deliverables: ['Responsive product UI', 'Interactive prototypes', 'Component systems', 'UX flows'], slug: 'digital-product-development' },
  { number: '02', title: 'UI/UX Design', description: 'We create intuitive, consistent interfaces that make digital experiences easier to understand and more enjoyable to use.', deliverables: ['UX research', 'Wireframing', 'Interface design', 'Design systems'], slug: 'ui-ux-design' },
  { number: '03', title: 'Frontend Engineering', description: 'We develop responsive, accessible and high-performance interfaces with modern frontend technologies.', deliverables: ['React applications', 'Responsive websites', 'Component systems', 'Performance optimization'], slug: 'frontend-engineering' },
  { number: '04', title: 'Creative Web & Brand', description: 'Distinctive landing pages, visual direction and digital storytelling for memorable brands.', deliverables: ['Landing pages', 'Creative direction', 'Visual systems', 'Brand storytelling'], slug: 'full-stack-development' },
]
function ServicesPage() {
  const { records, isLoading, error } = usePublishedContent('service')
  const managed = records.length > 0
  return <>
    <PageHero index="02" eyebrow="OUR SERVICES" title="Built around" accent="what matters." description="A frontend-first range of interface design, creative direction and web engineering for distinctive digital experiences." />
    <section className="service-detail-section"><Container>
      <div className="service-detail-intro"><span>CAPABILITIES / {managed ? `001—${String(records.length).padStart(3, '0')}` : '001—004'}</span><p>From early visual direction to responsive, polished frontend delivery.</p></div>
      {isLoading && <p className="public-content-state">Loading published services…</p>}
      {error && <p className="public-content-state" role="status">{error} Showing the studio's built-in services instead.</p>}
      {!isLoading && <div className="service-detail-list">{managed ? records.map((service, index) => <article className="service-detail-card" key={service.id}>
        <div className="service-detail-number">{String(index + 1).padStart(2, '0')}</div><div className="service-detail-main">{service.imageUrl && <img className="service-list-image" src={service.imageUrl} alt={`${service.title} visual`} loading="lazy" />}<h2>{service.title}</h2><p>{service.summary}</p><div className="service-deliverables">{service.technologies.map((tag) => <span key={tag}>{tag}</span>)}</div><Link to={`/services/${service.slug}`}>Explore capability <span aria-hidden="true">↗</span></Link></div>
      </article>) : defaults.map((service) => <article className="service-detail-card" key={service.number}>
        <div className="service-detail-number">{service.number}</div><div className="service-detail-main"><h2>{service.title}</h2><p>{service.description}</p><div className="service-deliverables">{service.deliverables.map((item) => <span key={item}>{item}</span>)}</div><Link to={`/services/${service.slug}`}>Explore capability <span aria-hidden="true">↗</span></Link></div>
      </article>)}</div>}
      {managed && !isLoading && <p className="public-content-note">Published services are loaded from this browser's local content store.</p>}
    </Container></section>
  </>
}
export default ServicesPage
