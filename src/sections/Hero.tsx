import { useRef } from 'react'
import { SectionLink } from '../components/SectionLink'
import { profile } from '../content/profile'
import { useScrollVar } from '../hooks/useScrollVar'

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  useScrollVar(ref)
  const { heroImage } = profile

  return (
    <section className="hero" ref={ref} aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow">Portfolio — {new Date().getFullYear()} edition</p>
        <h1 id="hero-title">
          <span className="hero-name">{profile.name}</span>{' '}
          <span className="hero-line">{profile.headline}</span>
        </h1>
        <p className="hero-intro">{profile.intro}</p>
        <div className="hero-actions">
          <SectionLink section="work" className="button button--solid">
            See selected work <span aria-hidden="true">↓</span>
          </SectionLink>
          <SectionLink section="contact" className="button">
            Say hello
          </SectionLink>
          {profile.cvUrl && (
            <a className="text-link" href={profile.cvUrl} target="_blank" rel="noreferrer">
              Download CV ↗
            </a>
          )}
        </div>
        <ul className="hero-meta">
          <li>{profile.location}</li>
          <li className="is-available">{profile.availability}</li>
        </ul>
      </div>

      <div className="hero-art">
        <span className="hero-orb" aria-hidden="true" />
        <div className="hero-arch">
          <img src={heroImage.src} alt={heroImage.alt} width={heroImage.width} height={heroImage.height} fetchPriority="high" />
        </div>
        <svg className="hero-badge" viewBox="0 0 140 140" aria-hidden="true">
          <defs>
            <path id="badge-ring" d="M70 70m-50 0a50 50 0 1 1 100 0a50 50 0 1 1-100 0" />
          </defs>
          <circle cx="70" cy="70" r="68" />
          <text>
            <textPath href="#badge-ring" textLength="312">
              open to collaborations ✦ say hello ✦
            </textPath>
          </text>
          <text className="hero-badge-star" x="70" y="80" textAnchor="middle">
            ✺
          </text>
        </svg>
      </div>
    </section>
  )
}
