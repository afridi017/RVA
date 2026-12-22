import { Reveal } from '../components/Reveal'
import { profile } from '../content/profile'
import { ContactForm } from './ContactForm'

export function Contact() {
  return (
    <section id="contact" className="contact" tabIndex={-1} aria-labelledby="contact-title">
      <div className="contact-inner">
        <Reveal className="contact-copy">
          <p className="eyebrow">No. 06</p>
          <h2 id="contact-title">Let’s make something.</h2>
          <p className="lede">A project, a role or just a question: send a note and say hello.</p>
          <ul className="socials">
            {profile.socials.map((social) => (
              <li key={social.label}>
                {social.url ? (
                  <a href={social.url} target="_blank" rel="noreferrer noopener">
                    <span>{social.label}</span>
                    <span>{social.handle} ↗</span>
                  </a>
                ) : (
                  <span className="social-empty">
                    <span>{social.label}</span>
                    <span>add your link</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={100}>
          <ContactForm />
        </Reveal>
      </div>
    </section>
  )
}
