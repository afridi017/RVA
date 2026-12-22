import { useState } from 'react'
import { Link } from 'react-router'
import { Art } from '../components/Art'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { projects } from '../content/projects'

const categories = ['All', ...new Set(projects.map((project) => project.category))]

export function Work() {
  const [filter, setFilter] = useState('All')
  const visible = projects.filter((project) => filter === 'All' || project.category === filter)

  return (
    <section id="work" className="section" tabIndex={-1} aria-labelledby="work-title">
      <SectionHeading number="01" id="work-title" title="Selected work" lede="A few things, told properly. Each one opens its own page." />

      <div className="chips" role="group" aria-label="Filter projects">
        {categories.map((category) => (
          <button key={category} type="button" className="chip" aria-pressed={filter === category} onClick={() => setFilter(category)}>
            {category}
          </button>
        ))}
      </div>

      <ul className="work-grid">
        {visible.map((project, index) => (
          <li key={project.slug}>
            <Reveal delay={(index % 2) * 90}>
              <Link to={`/work/${project.slug}`} className={`work-card tone-${project.tone}`}>
                <div className="work-cover">
                  <Art art={project.art} tone={project.tone} image={project.image} alt="" />
                </div>
                <p className="meta">
                  {project.category} · {project.year}
                  {project.sample && <span className="tag">Sample</span>}
                </p>
                <h3>{project.title}</h3>
                <p className="work-summary">{project.summary}</p>
                <span className="work-more">
                  Read the story <span aria-hidden="true">→</span>
                </span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
