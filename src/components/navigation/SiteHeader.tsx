
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useSiteProfile } from '../../hooks/useSiteProfile'
import BrandMark from '../brand/BrandMark'

const navigation = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Selected Work', to: '/work' },
  { label: 'Process', to: '/process' },
  { label: 'Expertise', to: '/expertise' },
  { label: 'Résumé', to: '/resume' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' },
]

function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (localStorage.getItem('auren-theme') as 'dark' | 'light') || 'dark')
  const [accent, setAccent] = useState(() => localStorage.getItem('auren-accent') || 'lime')
  const [reducedMotion, setReducedMotion] = useState(() => localStorage.getItem('auren-reduced-motion') === 'true')
  const location = useLocation()
  const profile = useSiteProfile()
  const menuToggleRef = useRef<HTMLButtonElement>(null)

  const closeMenu = () => { setIsMenuOpen(false); setIsSettingsOpen(false) }

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('auren-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.accent = accent
    localStorage.setItem('auren-accent', accent)
  }, [accent])

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(reducedMotion)
    localStorage.setItem('auren-reduced-motion', String(reducedMotion))
  }, [reducedMotion])

  useEffect(() => {
    setIsMenuOpen(false)
    setIsSettingsOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!isMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
        menuToggleRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  const isActiveRoute = (path: string) =>
    path === '/' ? location.pathname === '/' : (location.pathname === path || location.pathname.startsWith(`${path}/`))

  return (
    <header className={`site-header ${isMenuOpen ? 'menu-is-open' : ''}`}>
      <div className="header-inner">
        <Link
          to="/"
          className="brand"
          aria-label="AUREN Studio home"
          onClick={closeMenu}
        >
          <BrandMark className="brand-mark" />
          <span className="brand-name">{profile.brandName.replace(/\s+Studio$/i, '')}<span>.</span></span>
        </Link>

        <nav
          className={`main-navigation ${isMenuOpen ? 'navigation-open' : ''}`}
          id="primary-navigation"
          aria-label="Main navigation"
        >
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `nav-link ${isActive || isActiveRoute(item.to) ? 'is-active' : ''}`
              }
              onClick={closeMenu}
            >
              {item.label}
            </NavLink>
          ))}

          <button
            type="button"
            className="mobile-settings-link"
            aria-expanded={isSettingsOpen}
            aria-controls="site-preferences"
            onClick={() => setIsSettingsOpen((value) => !value)}
          >
            <span className="mobile-settings-icon" aria-hidden="true">⚙</span>
            <span>Display settings</span>
            <span className="mobile-settings-state">{isSettingsOpen ? 'CLOSE' : 'CUSTOMIZE'}</span>
          </button>
          <Link
            to="/contact"
            className="mobile-contact-link"
            onClick={closeMenu}
          >
            Start a project <span aria-hidden="true">↗</span>
          </Link>
        </nav>

        <div className="header-actions">
          <button type="button" className="settings-toggle" aria-label="Website settings" aria-expanded={isSettingsOpen} aria-controls="site-preferences" onClick={() => setIsSettingsOpen((value) => !value)}><span className="settings-icon" aria-hidden="true">⚙</span><span>Settings</span></button>
          <Link to="/contact" className="nav-cta">
            <span>Start a project</span>
            <span className="nav-cta-arrow" aria-hidden="true">↗</span>
          </Link>

          <button
            type="button"
            ref={menuToggleRef}
            className={`menu-toggle ${isMenuOpen ? 'is-open' : ''}`}
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            aria-controls="primary-navigation"
            onClick={() => setIsMenuOpen((current) => !current)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      {isSettingsOpen && <section id="site-preferences" className="site-preferences" aria-label="Website preferences">
        <div className="preferences-heading"><div><span>PERSONALIZE EXPERIENCE</span><h2>Display settings</h2></div><button type="button" aria-label="Close settings" onClick={() => setIsSettingsOpen(false)}>×</button></div>
        <div className="preference-row"><div><strong>Color theme</strong><small>Choose the interface appearance</small></div><div className="preference-options"><button type="button" className={theme === 'dark' ? 'selected' : ''} onClick={() => setTheme('dark')}>Dark</button><button type="button" className={theme === 'light' ? 'selected' : ''} onClick={() => setTheme('light')}>Light</button></div></div>
        <div className="preference-row"><div><strong>Accent color</strong><small>Change highlight details</small></div><div className="accent-options"><button type="button" aria-label="Lime accent" className="accent-dot accent-lime" aria-pressed={accent === 'lime'} onClick={() => setAccent('lime')} /><button type="button" aria-label="Blue accent" className="accent-dot accent-blue" aria-pressed={accent === 'blue'} onClick={() => setAccent('blue')} /><button type="button" aria-label="Violet accent" className="accent-dot accent-violet" aria-pressed={accent === 'violet'} onClick={() => setAccent('violet')} /><button type="button" aria-label="Coral accent" className="accent-dot accent-coral" aria-pressed={accent === 'coral'} onClick={() => setAccent('coral')} /></div></div>
        <label className="preference-motion"><span><strong>Reduce motion</strong><small>Limit decorative movement and transitions</small></span><input type="checkbox" checked={reducedMotion} onChange={(event) => setReducedMotion(event.target.checked)} /></label>
        <p className="preferences-note">Your preferences are saved only in this browser.</p>
      </section>}
    </header>
  )
}

export default SiteHeader
