import { Link } from 'react-router'
import { profile } from '../content/profile'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function NotFound() {
  useDocumentTitle(`Page not found — ${profile.name}`)

  return (
    <section className="not-found">
      <p className="eyebrow">404</p>
      <h1>This page drifted off like a loose kite.</h1>
      <Link to="/" className="button button--solid">
        Back to the start
      </Link>
    </section>
  )
}
