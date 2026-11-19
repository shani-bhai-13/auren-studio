import { Suspense, lazy, useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import Container from '../layout/Container'
import Reveal from '../motion/Reveal'
import { useInView } from '../../hooks/useInView'

const HeroScene = lazy(() =>
  import('../three/HeroScene').catch(() => ({
    default: () => <></>,
  }))
)

function ContactCTA() {
  const [failed, setFailed] = useState(false)
  const handleFallback = useCallback(() => setFailed(true), [])
  // Mount the WebGL scene only when this section is near the viewport.
  const [ref, near] = useInView<HTMLElement>(0, true, '300px 0px 300px 0px')

  return (
    <section className="contact-cta contact-cta--3d" ref={ref}>
      {near && !failed && (
        <div className="cta-stage" aria-hidden="true">
          <Suspense fallback={null}><HeroScene variant="cta" onFallback={handleFallback} /></Suspense>
        </div>
      )}
      <Container>
        <div className="contact-cta-top">
          <span>07 / HAVE AN IDEA?</span>
          <span>LET'S MAKE IT REAL.</span>
        </div>

        <div className="contact-cta-content">
          <Reveal as="h2">
            Something
            <br />
            <span>worth building?</span>
          </Reveal>

          <Reveal as="p" delay={120}>
            Tell us what you are imagining. Let's explore how thoughtful
            design and engineering can bring it to life.
          </Reveal>

          <Reveal delay={220}>
            <Link className="contact-cta-button" to="/contact">
              Start a conversation
              <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>
        </div>

        <div className="contact-cta-bottom">
          <span>IDEAS INTO EXPERIENCES.</span>
          <span>AUREN STUDIO — DIGITAL EXPERIENCES, ENGINEERED.</span>
        </div>
      </Container>
    </section>
  )
}

export default ContactCTA
