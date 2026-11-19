import { Link } from 'react-router-dom'
import Container from '../layout/Container'
import SectionLabel from './SectionLabel'
import { usePublishedContent } from '../../hooks/usePublishedContent'
import Reveal from '../motion/Reveal'
import TiltCard from '../motion/TiltCard'

const accents = ['#c5f36a', '#34d399', '#7dd3c0']

const projectImages = [
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1600&q=90',
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=90',
  'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=90',
]
const projects = [
  { number: '01', name: 'NOVA / Commerce', category: 'E-COMMERCE EXPERIENCE', description: 'A refined digital commerce concept designed around clarity, discovery and a seamless shopping experience.', year: '2026', type: 'Concept Project', slug: 'nova-commerce', visual: 'project-visual--nova', initials: 'N.', label: 'COMMERCE / 001' },
  { number: '02', name: 'PULSE / Analytics', category: 'SAAS PRODUCT DESIGN', description: 'A data-driven dashboard concept transforming complex business intelligence into a clear visual workspace.', year: '2026', type: 'Concept Project', slug: 'pulse-analytics', visual: 'project-visual--pulse', initials: 'P.', label: 'ANALYTICS / 002' },
  { number: '03', name: 'ATELIER / Studio', category: 'CREATIVE DIGITAL PLATFORM', description: 'An editorial-inspired platform concept for a contemporary creative brand with a distinctive digital identity.', year: '2026', type: 'Concept Project', slug: 'atelier-studio', visual: 'project-visual--atelier', initials: 'A.', label: 'CREATIVE / 003' },
]

function WorkSection() {
  const { records } = usePublishedContent('portfolio')
  const managed = records.length > 0
  const items = managed
    ? records.slice().sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured)).slice(0, 3).map((item, index) => ({ number: String(index + 1).padStart(2, '0'), name: item.title, category: item.category || 'SELECTED WORK', description: item.summary, year: item.updatedAt.slice(0, 4), type: 'AUREN PROJECT', slug: item.slug, visual: '', initials: `${item.title.charAt(0)}.`, label: item.category || `PROJECT / ${String(index + 1).padStart(3, '0')}`, imageUrl: item.imageUrl || projectImages[index % projectImages.length] }))
    : projects.map((item, index) => ({ ...item, imageUrl: projectImages[index] }))

  return (
    <section className="work-showcase" id="work"><Container>
      <SectionLabel label="04 / SELECTED WORK" detail="A SELECTION OF DIGITAL CONCEPTS" />
      <div className="work-heading"><Reveal as="h2">Ideas deserve<br /><span>exceptional execution.</span></Reveal><Reveal as="p" delay={120}>A closer look at the ideas, interfaces and digital experiences we explore through concept projects.</Reveal></div>
      <div className="projects-grid">
        {items.map((project, index) => <Reveal as="article" className={`project-card project-card--${index + 1}`} key={project.slug} delay={index * 100}><div style={{ ['--accent' as string]: accents[index % accents.length] }}>
          <TiltCard className="project-tilt" max={5}><Link className={`project-visual ${project.visual}${project.imageUrl ? ' project-visual--image' : ''}`} style={project.imageUrl ? { backgroundImage: `linear-gradient(180deg, rgba(10,12,10,.05), rgba(10,12,10,.5)), url("${project.imageUrl.replace(/"/g, '')}"), linear-gradient(135deg, #1b2a20, #0d120e)` } : undefined} to={`/work/${project.slug}`} aria-label={`View ${project.name}`}>
            <div className="project-visual-meta"><span>{project.label}</span><span>{project.number} / {String(items.length).padStart(2, '0')}</span></div>
            {!project.imageUrl && <div className="project-artwork" aria-hidden="true"><span className="project-artwork-mark">{project.initials}</span><span className="project-artwork-orbit" /><span className="project-artwork-orbit project-artwork-orbit--two" /></div>}
            <span className="project-glare" aria-hidden="true" />
            <span className="project-depth-chip" aria-hidden="true">{project.category}</span>
            <span className="project-open" aria-hidden="true">↗</span>
          </Link></TiltCard>
          <div className="project-info"><div><span className="project-category">{project.category}</span><h3>{project.name}</h3></div><span className="project-year">{project.year}</span></div>
          <p className="project-description">{project.description}</p>
          <div className="project-bottom"><span>{project.type}</span><Link to={`/work/${project.slug}`}>View project <span aria-hidden="true">↗</span></Link></div>
        </div></Reveal>)}
      </div>
      <div className="work-footer"><span>THOUGHTFUL CONCEPTS. INTENTIONAL EXECUTION.</span><Link to="/work">Explore all work <span aria-hidden="true">↗</span></Link></div>
    </Container></section>
  )
}
export default WorkSection
