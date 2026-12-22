import { Link, useParams } from 'react-router'
import { Art } from '../components/Art'
import { SectionLink } from '../components/SectionLink'
import { profile } from '../content/profile'
import { projects } from '../content/projects'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { NotFound } from './NotFound'

export function ProjectPage() {
  const { slug } = useParams()
  const index = projects.findIndex((project) => project.slug === slug)
  const project = projects[index]
  useDocumentTitle(project ? `${project.title} — ${profile.name}` : `Page not found — ${profile.name}`)

  if (!project) return <NotFound />
  const next = projects[(index + 1) % projects.length]

  return (
    <article className="project">
      <SectionLink section="work" className="back-link">
        ← All work
      </SectionLink>

      <header className="project-header">
        <p className="eyebrow">
          {project.category} · {project.year}
        </p>
        <h1>{project.title}</h1>
        <p className="lede">{project.summary}</p>
        {project.sample && <p className="sample-note">Sample case study. Replace it in src/content/projects.ts.</p>}
      </header>

      <div className="project-cover">
        <Art art={project.art} tone={project.tone} image={project.image} alt={`${project.title} cover`} />
      </div>

      <div className="project-body">
        <dl className="facts">
          <div>
            <dt>Role</dt>
            <dd>{project.role}</dd>
          </div>
          <div>
            <dt>Built with</dt>
            <dd>{project.stack.join(', ')}</dd>
          </div>
          <div>
            <dt>Year</dt>
            <dd>{project.year}</dd>
          </div>
          {project.links.length > 0 && (
            <div>
              <dt>Links</dt>
              <dd>
                {project.links.map((link) => (
                  <a key={link.url} href={link.url} target="_blank" rel="noreferrer noopener">
                    {link.label} ↗
                  </a>
                ))}
              </dd>
            </div>
          )}
        </dl>

        <div className="project-story">
          {project.description.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <h2>Highlights</h2>
          <ul>
            {project.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </div>
      </div>

      {next !== project && (
        <Link to={`/work/${next.slug}`} className={`next-project tone-${next.tone}`}>
          <span className="eyebrow">Next project</span>
          <span className="next-title">
            {next.title} <span aria-hidden="true">→</span>
          </span>
        </Link>
      )}
    </article>
  )
}
