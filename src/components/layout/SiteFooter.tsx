import { Link } from 'react-router-dom'
import { useSiteProfile } from '../../hooks/useSiteProfile'

const CURRENT_YEAR = new Date().getFullYear()

function SiteFooter() {
  const profile = useSiteProfile()
  const socials = [
    { label: 'Instagram', url: profile.instagram },
    { label: 'LinkedIn', url: profile.linkedin },
    { label: 'Behance', url: profile.behance },
  ].filter((item) => item.url)
  return (
    <footer className="site-footer">
      <div><span className="footer-kicker">HAVE SOMETHING IN MIND?</span><h2>Let's make it <span>matter.</span></h2></div>
      <Link className="footer-cta" to="/contact">Start a conversation <span aria-hidden="true">↗</span></Link>
      <div className="footer-bottom">
        <Link className="footer-brand" to="/">{profile.brandName.toUpperCase()}.</Link>
        <span>{profile.tagline}</span>
        <nav className="footer-legal-nav" aria-label="Footer navigation">
          {socials.map((item) => <a key={item.label} href={item.url} target="_blank" rel="noreferrer">{item.label}</a>)}
          <Link to="/resume">Résumé</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link>
        </nav>
        <span>© {CURRENT_YEAR} {profile.brandName} · Concept project</span>
      </div>
    </footer>
  )
}
export default SiteFooter
