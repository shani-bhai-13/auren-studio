
import PageHero from '../../components/shared/PageHero'
import Container from '../../components/layout/Container'

const phases = [
  {
    number: '01',
    title: 'Discover',
    subtitle: 'Understand the opportunity.',
    description:
      'We begin by understanding the business context, users, goals and constraints. This creates a shared foundation for meaningful decisions.',
    activities: ['Project discovery', 'Goal definition', 'Audience understanding', 'Requirements mapping'],
    outcome: 'A clear understanding of the problem.',
  },
  {
    number: '02',
    title: 'Define',
    subtitle: 'Create a considered direction.',
    description:
      'We translate the findings into a structured product direction, information architecture and technical approach.',
    activities: ['Product structure', 'User flows', 'Technical planning', 'Experience direction'],
    outcome: 'A practical plan for execution.',
  },
  {
    number: '03',
    title: 'Design & Build',
    subtitle: 'Turn the direction into reality.',
    description:
      'We develop the experience through iterative design and engineering, keeping usability, quality and consistency in focus.',
    activities: ['Interface development', 'Component architecture', 'Integration', 'Responsive implementation'],
    outcome: 'A working digital experience.',
  },
  {
    number: '04',
    title: 'Refine & Deliver',
    subtitle: 'Make the details matter.',
    description:
      'We review the experience, resolve issues, improve performance and prepare the product for its intended release.',
    activities: ['Quality assurance', 'Accessibility review', 'Performance checks', 'Release preparation'],
    outcome: 'A refined, delivery-ready product.',
  },
]

function ProcessPage() {
  return (
    <>
      <PageHero
        index="04"
        eyebrow="OUR PROCESS"
        title="Good work,"
        accent="well considered."
        description="A clear and collaborative process helps turn complex challenges into focused, useful and carefully engineered digital experiences."
      />

      <section className="process-detail-section">
        <Container>
          <div className="process-detail-heading">
            <span>THE FOUR PHASES</span>
            <p>Every project is different. Our process provides structure while leaving room for the right creative and technical decisions.</p>
          </div>

          <div className="process-detail-list">
            {phases.map((phase) => (
              <article className="process-detail-card" key={phase.number}>
                <div className="process-detail-index">
                  <span>{phase.number}</span>
                  <span>PHASE / 0{phase.number}</span>
                </div>

                <div className="process-detail-content">
                  <span>{phase.subtitle}</span>
                  <h2>{phase.title}</h2>
                  <p>{phase.description}</p>

                  <div className="process-activities">
                    {phase.activities.map((activity) => (
                      <span key={activity}>{activity}</span>
                    ))}
                  </div>

                  <div className="process-outcome">
                    <span>EXPECTED OUTCOME</span>
                    <strong>{phase.outcome}</strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}

export default ProcessPage
