import HeroSection from '../../components/layout/HeroSection'
import MarqueeStrip from '../../components/shared/MarqueeStrip'
import IntroSection from '../../components/shared/IntroSection'
import ServicesSection from '../../components/shared/ServicesSection'
import LabSection from '../../components/shared/LabSection'
import WorkSection from '../../components/shared/WorkSection'
import CapabilitiesSection from '../../components/shared/CapabilitiesSection'
import ProcessSection from '../../components/shared/ProcessSection'
import ContactCTA from '../../components/shared/ContactCTA'

function HomePage() {
  return (
    <>
      <HeroSection />
      <MarqueeStrip />
      <IntroSection />
      <ServicesSection />
      <LabSection />
      <WorkSection />
      <CapabilitiesSection />
      <ProcessSection />
      <ContactCTA />
    </>
  )
}

export default HomePage
