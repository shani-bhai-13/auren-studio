
import PageHero from '../../components/shared/PageHero'
import EditorialSection from '../../components/shared/EditorialSection'
import Container from '../../components/layout/Container'
import { useSiteProfile } from '../../hooks/useSiteProfile'

const principles = [
  {
    number: '01',
    title: 'Clarity over complexity',
    description:
      'We believe the best digital products make complicated things feel simple, intuitive and accessible.',
  },
  {
    number: '02',
    title: 'Purpose before pixels',
    description:
      'Every design decision and engineering choice should support a clear objective and meaningful outcome.',
  },
  {
    number: '03',
    title: 'Details make the difference',
    description:
      'From interaction feedback to responsive behavior, thoughtful details shape exceptional experiences.',
  },
  {
    number: '04',
    title: 'Engineering with intention',
    description:
      'We value maintainable architecture, performance, accessibility and quality as essential parts of the experience.',
  },
]

function AboutPage() {
  const profile = useSiteProfile()
  return (
    <>
      <PageHero
        index="01"
        eyebrow="ABOUT THE STUDIO"
        title="We believe in"
        accent="better digital."
        description={profile.introduction || `${profile.brandName} is a ${profile.professionalRole.toLowerCase()} focused on bringing ambitious ideas to life through thoughtful design and technology.`}
      />

      <EditorialSection
        index="01"
        label="OUR PERSPECTIVE"
        title="Technology is powerful. Its experience should feel effortless."
        description={profile.professionalSummary || "We see digital products as more than interfaces and lines of code. They are experiences that connect people with ideas, make everyday work easier and help ambitious businesses move forward."}
        variant="stone"
      />

      {(profile.education.length > 0 || profile.experience.length > 0 || profile.achievements.length > 0) && (
        <section className="principles-section">
          <Container>
            <div className="principles-heading"><span>PROFILE / BACKGROUND</span><h2>Experience and <span>milestones.</span></h2></div>
            <div className="principles-list">
              {profile.experience.length > 0 && <article className="principle-card"><span>01</span><h3>Experience</h3>{profile.experience.map((item) => <p key={item}>{item}</p>)}</article>}
              {profile.education.length > 0 && <article className="principle-card"><span>02</span><h3>Education</h3>{profile.education.map((item) => <p key={item}>{item}</p>)}</article>}
              {profile.achievements.length > 0 && <article className="principle-card"><span>03</span><h3>Achievements</h3>{profile.achievements.map((item) => <p key={item}>{item}</p>)}</article>}
            </div>
          </Container>
        </section>
      )}

      <section className="principles-section">
        <Container>
          <div className="principles-heading">
            <span>02 / WHAT GUIDES US</span>
            <h2>
              Principles behind
              <br />
              <span>every decision.</span>
            </h2>
          </div>

          <div className="principles-list">
            {principles.map((principle) => (
              <article className="principle-card" key={principle.number}>
                <span>{principle.number}</span>
                <h3>{principle.title}</h3>
                <p>{principle.description}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <EditorialSection
        index="03"
        label="THE WAY FORWARD"
        title="Thoughtful strategy. Distinctive design. Reliable engineering."
        description="Our approach brings these disciplines together to create coherent digital experiences, from the first product idea to the final interaction."
        variant="dark"
      />
    </>
  )
}

export default AboutPage
