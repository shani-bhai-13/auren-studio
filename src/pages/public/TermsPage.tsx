import { Link } from 'react-router-dom'
import PageHero from '../../components/shared/PageHero'
import '../../styles/legal.css'

const sections = [
  {
    title: '1. Demonstration purpose',
    paragraphs: [
      'AUREN Studio is a fictional portfolio project. Its pages, service descriptions, project concepts, sample records and dashboard are provided to demonstrate design and software capabilities.',
      'Nothing on this website should be interpreted as a binding offer to provide professional services or as evidence of a real client engagement.',
    ],
  },
  {
    title: '2. Demo content and project examples',
    paragraphs: [
      'Portfolio entries are concept projects unless expressly identified otherwise. Names, descriptions, interface previews and sample data may be illustrative.',
      'Do not rely on sample metrics, timelines, prices or project outcomes as real commercial commitments.',
    ],
  },
  {
    title: '3. Acceptable use',
    paragraphs: [
      'You may explore the public pages and use the interactive demonstration features for evaluation and learning.',
      'Do not attempt to disrupt the website, exploit its demo login, upload unlawful material or use the demonstration to store confidential or sensitive information.',
    ],
  },
  {
    title: '4. No production security or service guarantee',
    paragraphs: [
      'The administration experience is a browser-based demonstration and is not a production management system. It does not provide server-side access control, remote backups or multi-user synchronization.',
      'The website is provided as-is for portfolio demonstration. Availability, data persistence and third-party resources may change without notice.',
    ],
  },
  {
    title: '5. Intellectual property',
    paragraphs: [
      'The original code, visual identity and authored content created for this demonstration are presented as portfolio work. Third-party fonts, libraries and assets remain subject to their respective licenses and terms.',
      'You may not represent the fictional AUREN Studio brand or its concept projects as your own real business or client work.',
    ],
  },
  {
    title: '6. Updates to these terms',
    paragraphs: [
      'These terms may be revised as the demonstration develops. Continued use of the demonstration after an update indicates acceptance of the revised terms for this portfolio experience.',
    ],
  },
]

function TermsPage() {
  return (
    <div className="legal-page">
      <PageHero
        index="04"
        eyebrow="LEGAL / TERMS"
        title="Clear terms."
        accent="No surprises."
        description="The conditions for exploring and interacting with this portfolio demonstration."
      />
      <div className="legal-content">
        <div className="legal-meta">DEMONSTRATION TERMS · LAST UPDATED NOVEMBER 2026</div>
        <p className="legal-intro">
          These terms apply to the AUREN Studio demonstration website, a
          fictional concept created for portfolio and evaluation purposes.
        </p>
        {sections.map((section) => (
          <section className="legal-section" key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
        <div className="legal-back-link">
          <Link to="/">Return to AUREN Studio ↗</Link>
        </div>
      </div>
    </div>
  )
}

export default TermsPage
