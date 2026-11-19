import Container from '../layout/Container'
import SectionLabel from './SectionLabel'
import Reveal from '../motion/Reveal'
import InteractiveCube from '../three/InteractiveCube'

const pillars = [
  { title: 'Form', text: 'Geometry, light and material studied like a product shot, not a stock template.' },
  { title: 'Motion', text: 'Movement that explains, guides and rewards — never decoration for its own sake.' },
  { title: 'Performance', text: 'GPU-friendly scenes with fallbacks, so the wow factor never costs usability.' },
]

function LabSection() {
  return (
    <section className="lab-section" id="lab">
      <Container>
        <SectionLabel label="03 / THE LAB" detail="DRAG THE OBJECT" />
        <div className="lab-grid">
          <div className="lab-copy">
            <Reveal as="h2">Built in three<br /><span>dimensions.</span></Reveal>
            <Reveal as="p" delay={120}>Every project starts as an object we can turn around in our hands. This cube is live — grab it, spin it, throw it. That curiosity is how we design.</Reveal>
            <ul className="lab-pillars">
              {pillars.map((item, index) => (
                <Reveal as="li" key={item.title} delay={200 + index * 100}><strong>{item.title}</strong><span>{item.text}</span></Reveal>
              ))}
            </ul>
          </div>
          <Reveal variant="scale" className="lab-stage"><InteractiveCube /></Reveal>
        </div>
      </Container>
    </section>
  )
}

export default LabSection
