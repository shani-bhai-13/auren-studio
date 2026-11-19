
import Container from '../layout/Container'
import SectionLabel from './SectionLabel'

const technologyGroups = [
  {
    number: '01',
    name: 'Frontend',
    description: 'Building responsive, accessible digital interfaces.',
    technologies: ['React', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3'],
  },
  {
    number: '02',
    name: 'Interface & Interaction',
    description: 'Crafting responsive layouts and polished client-side interactions.',
    technologies: ['Responsive UI', 'Micro-interactions', 'Accessibility', 'Motion'],
  },
  {
    number: '03',
    name: 'Design & Visuals',
    description: 'Turning visual direction into a cohesive, memorable web experience.',
    technologies: ['Figma', 'Design Systems', 'Typography', 'Visual Hierarchy'],
  },
  {
    number: '04',
    name: 'Tools & Workflow',
    description: 'Keeping the frontend workflow fast, maintainable and production-minded.',
    technologies: ['Git', 'GitHub', 'Vite', 'Figma', 'Optimization'],
  },
]

function CapabilitiesSection() {
  return (
    <section className="capabilities-section" id="expertise">
      <Container>
        <SectionLabel
          label="05 / OUR EXPERTISE"
          detail="TOOLS ARE ONLY THE BEGINNING"
        />

        <div className="capabilities-intro">
          <h2>
            The right tools.
            <br />
            <span>Thoughtfully applied.</span>
          </h2>

          <p>
            Technology should serve the experience, not complicate it.
            We select the right tools and engineering approaches for
            the problem at hand.
          </p>
        </div>

        <div className="capabilities-list">
          {technologyGroups.map((group) => (
            <article className="capability-row" key={group.number}>
              <span className="capability-number">{group.number}</span>

              <div className="capability-name">
                <h3>{group.name}</h3>
                <p>{group.description}</p>
              </div>

              <div className="capability-tags">
                {group.technologies.map((technology) => (
                  <span key={technology}>{technology}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  )
}

export default CapabilitiesSection
