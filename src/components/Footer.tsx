import { profile } from '../content/profile'
import { sections } from '../content/site'
import { scrollBehavior } from '../lib/motion'
import { SectionLink } from './SectionLink'

export function Footer() {
  return (
    <footer className="site-footer">
      <p className="footer-name">{profile.name}</p>
      <ul className="footer-links">
        {sections.map((section) => (
          <li key={section.id}>
            <SectionLink section={section.id}>{section.label}</SectionLink>
          </li>
        ))}
      </ul>
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <button type="button" className="text-button" onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}>
          Back to top ↑
        </button>
      </div>
    </footer>
  )
}
