import { profile } from '../content/profile'

export function Marquee() {
  // Two identical halves so the loop can translate by exactly 50%.
  const half = [...profile.skills, ...profile.skills]
  const items = [...half, ...half]

  return (
    <div className="marquee">
      <ul className="marquee-track" aria-label="Skills">
        {items.map((skill, index) => (
          <li key={`${skill}-${index}`} aria-hidden={index >= profile.skills.length || undefined}>
            {skill}
            <span aria-hidden="true">✺</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
