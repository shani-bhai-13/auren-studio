import Container from '../layout/Container'
import SectionLabel from './SectionLabel'
import Reveal from '../motion/Reveal'
import FloatingShapes from '../three/FloatingShapes'
import { useParallax } from '../../hooks/useParallax'

const stats = [
  { value: '3D', label: 'Interactive scenes' },
  { value: '60fps', label: 'Performance target' },
  { value: '100%', label: 'Responsive' },
]

function IntroSection() {
  const ref = useParallax<HTMLElement>()
  return (
    <section className="intro-section intro-section--3d" id="about" ref={ref}>
      <FloatingShapes />
      <Container>
        <SectionLabel label="01 / THE STUDIO" detail="STRATEGY · DESIGN · ENGINEERING" />

        <div className="intro-content">
          <Reveal as="h2">
            Technology should feel
            <span className="editorial-text"> effortless.</span>
          </Reveal>

          <Reveal as="p" delay={140}>
            We focus on the part people see, feel and interact with.
            Carefully designed interfaces, expressive visuals and smooth
            interactions turn a simple website into an experience.
          </Reveal>

          <ul className="intro-stats">
            {stats.map((item, index) => (
              <Reveal as="li" key={item.label} delay={240 + index * 90}>
                <strong>{item.value}</strong><span>{item.label}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  )
}

export default IntroSection
