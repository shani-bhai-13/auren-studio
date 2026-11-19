import { Link } from 'react-router-dom'
import Container from '../../components/layout/Container'
import { useSiteProfile } from '../../hooks/useSiteProfile'
import { useResumeDocument } from '../../hooks/useResumeDocument'
import { apiConfig } from '../../services/api/ApiClient'

function ResumePage() {
  const profile = useSiteProfile()
  const { resume, loading } = useResumeDocument()
  const sections = [
    { title: 'Professional experience', items: profile.experience },
    { title: 'Education', items: profile.education },
    { title: 'Selected achievements', items: profile.achievements },
  ].filter((section) => section.items.length > 0)

  return <div className="resume-page">
    <Container>
      <div className="resume-topline"><span>PROFILE / CURRICULUM VITAE</span><Link to="/about">Back to studio ↗</Link></div>
      <header className="resume-hero"><span className="resume-kicker">{profile.brandName.toUpperCase()} · PROFESSIONAL PROFILE</span><h1>{profile.professionalRole || 'Professional profile'}<span>.</span></h1><p>{profile.introduction || profile.professionalSummary || 'A concise overview of professional focus, capabilities and background.'}</p>
        {resume && <a className="button button--secondary button--lg resume-download" href={resume.fileUrl ? `${resume.fileUrl}?download=1` : resume.dataUrl ?? (apiConfig.isConfigured ? `${apiConfig.baseUrl}/api/resume/file?download=1` : undefined)} download={resume.name}>Download PDF résumé <span aria-hidden="true">↓</span></a>}
        {!loading && !resume && <span className="resume-no-pdf">PDF résumé not currently available.</span>}
      </header>
      {profile.professionalSummary && <section className="resume-section"><span className="resume-section-index">01 / SUMMARY</span><div><h2>Professional summary</h2><p>{profile.professionalSummary}</p></div></section>}
      {profile.skills.length > 0 && <section className="resume-section"><span className="resume-section-index">02 / CAPABILITIES</span><div><h2>Skills & expertise</h2><ul className="resume-skills">{profile.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul></div></section>}
      {sections.map((section, index) => <section className="resume-section" key={section.title}><span className="resume-section-index">{String(index + 3).padStart(2, '0')} / BACKGROUND</span><div><h2>{section.title}</h2><ul className="resume-detail-list">{section.items.map((item) => <li key={item}>{item}</li>)}</ul></div></section>)}
      <footer className="resume-bottom"><span>{profile.contactEmail}</span><Link to="/contact">Discuss an opportunity ↗</Link></footer>
    </Container>
  </div>
}

export default ResumePage
