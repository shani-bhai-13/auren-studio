import { Link } from 'react-router-dom'
import Container from '../layout/Container'
import SectionLabel from './SectionLabel'
import { usePublishedContent } from '../../hooks/usePublishedContent'
import Reveal from '../motion/Reveal'
import TiltCard from '../motion/TiltCard'
import ServiceObject, { type ServiceObjectVariant } from '../three/ServiceObject'

const serviceImages = [
  'https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=1000&q=85',
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1000&q=85',
]
const serviceVariants: ServiceObjectVariant[] = ['cube', 'layers', 'rings', 'orb']
const services = [
  { number: '01', title: 'Digital Product Development', description: 'Designing polished frontend experiences for ambitious product ideas, from responsive web apps to interactive prototypes.', tags: ['Web Applications', 'SaaS Platforms', 'Product Engineering'], slug: 'digital-product-development' },
  { number: '02', title: 'UI/UX & Digital Experience', description: 'User-first layouts, clear navigation and thoughtful interactions that make digital experiences feel effortless.', tags: ['Product Design', 'UX Strategy', 'Design Systems'], slug: 'ui-ux-design' },
  { number: '03', title: 'Frontend Engineering', description: 'Modern, accessible and responsive interfaces built with React, TypeScript and a careful eye for detail.', tags: ['React', 'TypeScript', 'Performance'], slug: 'frontend-engineering' },
  { number: '04', title: 'Creative Web & Brand', description: 'Distinctive visual systems, polished landing pages and digital storytelling that make a brand feel memorable.', tags: ['Creative Direction', 'Visual Identity', 'Landing Pages'], slug: 'full-stack-development' },
]

function ServicesSection() {
  const { records } = usePublishedContent('service')
  const items = records.length ? records.map((item, index) => ({ number: String(index + 1).padStart(2, '0'), title: item.title, description: item.summary, tags: item.technologies.length ? item.technologies : [item.category || 'Studio service'], slug: item.slug, imageUrl: item.imageUrl || serviceImages[index] })) : services.map((item, index) => ({ ...item, imageUrl: serviceImages[index] }))
  return <section className="services-section" id="services"><Container>
    <SectionLabel label="02 / WHAT WE DO" detail="STRATEGY · DESIGN · ENGINEERING" />
    <div className="services-heading"><Reveal as="h2">Complex challenges.<br /><span>Considered solutions.</span></Reveal><Reveal as="p" delay={120}>Frontend-first design, visual storytelling and thoughtful interaction—without requiring a paid backend to showcase the experience.</Reveal></div>
    <div className="services-grid">{items.slice(0, 4).map((service, index) => <Reveal key={service.slug} delay={index * 90} className="service-reveal"><TiltCard as="article" className="service-card" max={5}>
      <div className="service-card-image">
        {service.imageUrl && <img src={service.imageUrl} alt="" loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none' }} />}
        <span className="service-image-shade"/>
        <ServiceObject variant={serviceVariants[index % serviceVariants.length]} />
        <span className="service-image-caption">OBJECT / {service.number}</span>
      </div>
      <div className="service-card-top"><span className="service-number">{service.number}</span><span className="service-arrow" aria-hidden="true">↗</span></div>
      <h3>{service.title}</h3><p>{service.description}</p>
      <div className="service-tags">{service.tags.slice(0, 4).map((tag) => <span key={tag}>{tag}</span>)}</div>
      <Link className="service-link" to={`/services/${service.slug}`} aria-label={`Explore ${service.title}`}>Explore service <span aria-hidden="true">↗</span></Link>
    </TiltCard></Reveal>)}</div>
  </Container></section>
}
export default ServicesSection
