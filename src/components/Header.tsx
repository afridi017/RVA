import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { profile } from '../content/profile'
import { sectionIds, sections } from '../content/site'
import { useActiveSection } from '../hooks/useActiveSection'
import { SectionLink } from './SectionLink'

export function Header() {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const activeSection = useActiveSection(sectionIds, location.pathname === '/')
  const active = location.pathname.startsWith('/work/') ? 'work' : activeSection

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  // Close the mobile menu after any navigation.
  useEffect(() => setMenuOpen(false), [location.key])

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', menuOpen)
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false)
    const desktop = window.matchMedia('(min-width: 861px)')
    const onDesktop = () => desktop.matches && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onDesktop)
    return () => {
      window.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onDesktop)
      document.documentElement.classList.remove('menu-open')
    }
  }, [menuOpen])

  const links = sections.map((section) => (
    <li key={section.id}>
      <SectionLink section={section.id} current={active === section.id} onNavigate={() => setMenuOpen(false)}>
        {section.label}
      </SectionLink>
    </li>
  ))

  return (
    <header className={`site-header ${scrolled || menuOpen ? 'is-scrolled' : ''}`}>
      <div className="header-row">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            {profile.monogram}
          </span>
          <span className="brand-name">{profile.name}</span>
        </Link>
        <nav className="site-nav" aria-label="Main">
          <ul>{links}</ul>
        </nav>
        <button
          type="button"
          className="menu-button"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </div>
      <nav id="mobile-menu" className="mobile-menu" aria-label="Main" hidden={!menuOpen}>
        <ul>{links}</ul>
      </nav>
    </header>
  )
}
