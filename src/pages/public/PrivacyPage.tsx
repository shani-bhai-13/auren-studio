import { Link } from 'react-router-dom'
import PageHero from '../../components/shared/PageHero'
import '../../styles/legal.css'

const sections = [
  {
    title: '1. About this demonstration',
    paragraphs: [
      'AUREN Studio is a fictional digital studio concept created to demonstrate web design and frontend application engineering. It is not presented as a real operating agency.',
      'This website may include interactive demonstrations such as project inquiries, an administration workspace and locally stored sample content.',
    ],
  },
  {
    title: '2. Information entered into forms',
    paragraphs: [
      'When you submit the demonstration inquiry form, the information is stored in your current browser using local browser storage. It is not transmitted to an AUREN Studio server or shared with another visitor through this demo.',
      'Do not enter passwords, payment details, confidential business information or sensitive personal information into demonstration forms.',
    ],
  },
  {
    title: '3. Local storage and browser data',
    paragraphs: [
      'The demonstration may use IndexedDB, Local Storage or Session Storage to remember sample inquiries, interface preferences, a locally uploaded PDF résumé and the temporary demo login session. The résumé PDF is limited to 5 MB and remains in the current browser unless exported in a workspace backup.',
      'This information can be removed when you clear site data, use a different browser or device, or reset the demonstration data. Local browser storage is not a cloud backup.',
    ],
  },
  {
    title: '4. Third-party resources',
    paragraphs: [
      'The website may load fonts, images or other resources from third-party providers. Those providers may process technical request information under their own privacy terms.',
      'The demonstration does not claim that third-party resources are operated by AUREN Studio.',
    ],
  },
  {
    title: '5. Security and limitations',
    paragraphs: [
      'The admin area uses a client-side demonstration login. It is not production authentication, does not protect server-side data and must not be used to store real business records.',
      'No method of browser-based storage should be treated as a secure vault for sensitive information.',
    ],
  },
  {
    title: '6. Changes and contact',
    paragraphs: [
      'This notice may be updated as the portfolio demonstration evolves. Since AUREN Studio is a fictional concept, the contact details shown elsewhere on the site are illustrative and should not be treated as a verified business contact.',
    ],
  },
]

function PrivacyPage() {
  return (
    <div className="legal-page">
      <PageHero
        index="03"
        eyebrow="LEGAL / PRIVACY"
        title="Privacy, made"
        accent="clear."
        description="A straightforward explanation of how this portfolio demonstration handles information."
      />
      <div className="legal-content">
        <div className="legal-meta">DEMONSTRATION NOTICE · LAST UPDATED NOVEMBER 2026</div>
        <p className="legal-intro">
          This page describes the data behavior of the AUREN Studio portfolio
          demonstration. It is not a notice for a real commercial agency.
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
          <Link to="/contact">Return to the project inquiry page ↗</Link>
        </div>
      </div>
    </div>
  )
}

export default PrivacyPage
