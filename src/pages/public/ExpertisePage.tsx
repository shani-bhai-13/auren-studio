
import PageHero from '../../components/shared/PageHero'
import Container from '../../components/layout/Container'
import { useSiteProfile } from '../../hooks/useSiteProfile'

const disciplines = [
  {
    number: '01',
    title: 'Interface Engineering',
    description: 'Responsive, accessible and maintainable frontend experiences.',
    tools: ['React', 'TypeScript', 'JavaScript', 'CSS', 'Vite'],
  },
  {
    number: '02',
    title: 'Interaction & Motion',
    description: 'Purposeful micro-interactions, smooth motion and accessible behavior.',
    tools: ['CSS Motion', 'Transitions', 'Interaction Design', 'Accessibility'],
  },
  {
    number: '03',
    title: 'Visual Design',
    description: 'Consistent layouts, expressive typography and image-led storytelling.',
    tools: ['Figma', 'Typography', 'Composition', 'Design Systems'],
  },
  {
    number: '04',
    title: 'Design & Delivery',
    description: 'Consistent design systems and practical development workflows.',
    tools: ['Figma', 'Git', 'GitHub', 'Cloudflare Pages'],
  },
]

function ExpertisePage() {
  const profile = useSiteProfile()
  const displayedDisciplines = profile.skills.length > 0
    ? [{ number: '01', title: 'Skills & Technologies', description: 'Technologies and tools listed in the professional profile.', tools: profile.skills }]
    : disciplines
  return (
    <>
      <PageHero
        index="05"
        eyebrow="OUR EXPERTISE"
        title="Engineering"
        accent="with purpose."
        description="Our approach focuses on modern frontend systems, accessible interactions, visual design and practical delivery."
      />

      <section className="expertise-detail-section">
        <Container>
          <div className="expertise-intro">
            <span>TECHNOLOGY / CAPABILITIES</span>
            <h2>
              Technology serves
              <br />
              <span>the experience.</span>
            </h2>
          </div>

          <div className="expertise-grid">
            {displayedDisciplines.map((discipline) => (
              <article className="expertise-card" key={discipline.number}>
                <div className="expertise-card-top">
                  <span>{discipline.number}</span>
                  <span aria-hidden="true">↗</span>
                </div>

                <h3>{discipline.title}</h3>
                <p>{discipline.description}</p>

                <div className="expertise-tools">
                  {discipline.tools.map((tool) => (
                    <span key={tool}>{tool}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <p className="expertise-disclaimer">
            {profile.skills.length > 0 ? 'Skills shown here are managed through the admin professional profile.' : "Technology references describe the studio's intended capabilities and project toolkit. Specific tools are selected according to each project's requirements."}
          </p>
        </Container>
      </section>
    </>
  )
}

export default ExpertisePage
