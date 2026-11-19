import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import SiteHeader from '../components/navigation/SiteHeader'
import SiteFooter from '../components/layout/SiteFooter'
import ScrollProgress from '../components/motion/ScrollProgress'

const pageMeta: Record<string, { title: string; description: string }> = {
  '/': { title: 'AUREN Studio — Digital Experiences, Engineered.', description: 'AUREN Studio explores thoughtful digital product design, creative engineering and distinctive web experiences.' },
  '/about': { title: 'About — AUREN Studio', description: 'Discover the principles, perspective and people behind AUREN Studio.' },
  '/resume': { title: 'Résumé — AUREN Studio', description: 'Professional profile, skills, experience and résumé document.' },
  '/services': { title: 'Services — AUREN Studio', description: 'Explore digital strategy, design and engineering services.' },
  '/work': { title: 'Selected Work — AUREN Studio', description: 'Explore selected digital projects and case studies from AUREN Studio.' },
  '/process': { title: 'Our Process — AUREN Studio', description: 'A clear, collaborative process for shaping and building digital experiences.' },
  '/expertise': { title: 'Expertise — AUREN Studio', description: 'Explore the tools, technologies and capabilities behind AUREN Studio.' },
  '/contact': { title: 'Start a Project — AUREN Studio', description: 'Get in touch to discuss a digital project or collaboration.' },
  '/faq': { title: 'FAQ — AUREN Studio', description: 'Answers to common questions about the AUREN Studio demonstration.' },
  '/privacy': { title: 'Privacy — AUREN Studio', description: 'How this AUREN Studio demonstration handles information and browser data.' },
  '/terms': { title: 'Terms — AUREN Studio', description: 'Terms and limitations for the AUREN Studio portfolio demonstration.' },
}

function PublicLayout() {
  const location = useLocation()
  useEffect(() => {
    document.documentElement.dataset.page = location.pathname.split('/').filter(Boolean)[0] || 'home'
    if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
    const basePath = `/${location.pathname.split('/').filter(Boolean)[0] ?? ''}`
    const meta = pageMeta[location.pathname] ?? pageMeta[basePath] ?? { title: 'AUREN Studio — Digital Experiences, Engineered.', description: 'AUREN Studio — Digital Experiences, Engineered.' }
    document.title = meta.title
    let description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!description) {
      description = document.createElement('meta')
      description.name = 'description'
      document.head.appendChild(description)
    }
    description.content = meta.description

    const updateMeta = (selector: string, value: string) => {
      let tag = document.querySelector<HTMLMetaElement>(selector)
      if (!tag) {
        tag = document.createElement('meta')
        const match = selector.match(/\[(property|name)="([^"]+)"\]/)
        if (match) tag.setAttribute(match[1], match[2])
        document.head.appendChild(tag)
      }
      tag.content = value
    }

    updateMeta('meta[property="og:title"]', meta.title)
    updateMeta('meta[property="og:description"]', meta.description)
    updateMeta('meta[name="twitter:title"]', meta.title)
    updateMeta('meta[name="twitter:description"]', meta.description)
  }, [location.pathname])

  return <>
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <SiteHeader />
    <ScrollProgress />
    <main id="main-content" tabIndex={-1} key={location.pathname} className="page-enter"><Outlet /></main>
    <SiteFooter />
  </>
}

export default PublicLayout
