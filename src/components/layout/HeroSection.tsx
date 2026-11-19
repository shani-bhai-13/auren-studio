
import { Suspense, lazy, useCallback, useState } from 'react'
import { Link } from 'react-router-dom'

// Lazy load with a safe fallback if WebGL chunk fails
const HeroScene = lazy(() =>
  import('../three/HeroScene').catch(() => ({
    default: () => <></>,
  }))
)

function HeroSection() {
  const [fallback, setFallback] = useState(false)

  const handleFallback = useCallback(() => {
    setFallback(true)
  }, [])

  return (
    <section className="hero hero--upgrade hero--immersive" id="home">
      <div className="hero-stage" aria-hidden="true">
        {fallback ? (
          <div className="hero-photo-orb">
            <span className="orb-ring orb-ring--one" />
            <span className="orb-ring orb-ring--two" />
            <span className="orb-ring orb-ring--three" />
            <span className="orb-core" />
          </div>
        ) : (
          <Suspense fallback={null}>
            <HeroScene onFallback={handleFallback} />
          </Suspense>
        )}

        <span className="hero-stage-glow" />
      </div>

      <div className="hero-content">
        <div className="eyebrow">
          <span className="status-dot" />
          DIGITAL DESIGN &amp; CREATIVE ENGINEERING STUDIO
        </div>

        <h1>
          Digital,<br />
          <span className="hero-heading-light">made</span> with<br />
          <span className="hero-heading-accent">intention.</span>
        </h1>

        <div className="hero-bottom">
          <p className="hero-description">
            Striking, responsive websites and immersive 3D experiences —
            shaped from first idea to polished frontend.
          </p>

          <div className="hero-actions">
            <Link className="hero-cta" to="/contact">
              Start a project <span aria-hidden="true">↗</span>
            </Link>

            <a className="text-link" href="#work">
              Explore selected work <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </div>

      <div className="hero-meta" aria-hidden="true">
        <span>CREATIVE CODE / 001</span>
        <span>MOVE YOUR CURSOR</span>
      </div>

      <div className="hero-footer">
        <span>DESIGN-LED. FRONTEND-FOCUSED. DETAIL-OBSESSED.</span>
        <a href="#about">
          SCROLL TO EXPLORE <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  )
}

export default HeroSection
