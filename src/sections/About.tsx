import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { profile } from '../content/profile'

export function About() {
  return (
    <section id="about" className="section about" tabIndex={-1} aria-labelledby="about-title">
      <Reveal className="portrait">
        <figure>
          {profile.portrait ? (
            <img src={profile.portrait} alt={`Portrait of ${profile.name}`} loading="lazy" />
          ) : (
            <div className="portrait-placeholder" role="img" aria-label="Portrait placeholder">
              <span aria-hidden="true">{profile.monogram}</span>
            </div>
          )}
          <figcaption>{profile.portrait ? profile.name : 'Your photo goes here'}</figcaption>
        </figure>
      </Reveal>

      <div className="about-copy">
        <SectionHeading number="02" id="about-title" title="About" />
        <Reveal>
          {profile.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <dl className="facts">
            <div>
              <dt>Based in</dt>
              <dd>{profile.location}</dd>
            </div>
            <div>
              <dt>Right now</dt>
              <dd>{profile.availability}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{profile.email}</dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  )
}
