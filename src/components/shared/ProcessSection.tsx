
import Container from '../layout/Container'
import SectionLabel from './SectionLabel'

const stages = [
  {
    number: '01',
    title: 'Discover',
    description:
      'We understand the goals, audience, challenges and opportunities before defining the direction.',
    output: 'Research & Direction',
  },
  {
    number: '02',
    title: 'Define',
    description:
      'We establish the product structure, experience strategy and technical approach.',
    output: 'Strategy & Architecture',
  },
  {
    number: '03',
    title: 'Design & Build',
    description:
      'We transform the direction into a polished interface and engineer the underlying experience.',
    output: 'Design & Development',
  },
  {
    number: '04',
    title: 'Refine & Deliver',
    description:
      'We test, improve, optimize and prepare the experience for a confident release.',
    output: 'Quality & Delivery',
  },
]

function ProcessSection() {
  return (
    <section className="process-section" id="process">
      <Container>
        <SectionLabel
          label="06 / HOW WE WORK"
          detail="FROM FIRST THOUGHT TO FINAL DETAIL"
        />

        <div className="process-heading">
          <h2>
            Good work is
            <br />
            <span>never accidental.</span>
          </h2>

          <p>
            A considered process gives ambitious ideas the structure
            and attention they need to become meaningful products.
          </p>
        </div>

        <div className="process-grid">
          {stages.map((stage) => (
            <article className="process-card" key={stage.number}>
              <div className="process-card-top">
                <span>{stage.number}</span>
                <span aria-hidden="true">↗</span>
              </div>

              <h3>{stage.title}</h3>

              <p>{stage.description}</p>

              <div className="process-output">
                <span>KEY OUTPUT</span>
                <strong>{stage.output}</strong>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  )
}

export default ProcessSection
