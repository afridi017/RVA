import type { MouseEvent, ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { scrollBehavior } from '../lib/motion'

interface SectionLinkProps {
  section: string
  children: ReactNode
  className?: string
  current?: boolean
  onNavigate?: () => void
}

/**
 * Links to a section of the home page. On the home page it scrolls smoothly;
 * from other pages it navigates and lets the router jump to the section.
 */
export function SectionLink({ section, children, className, current, onNavigate }: SectionLinkProps) {
  const { pathname } = useLocation()

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onNavigate?.()
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0
    const target = pathname === '/' && !modified ? document.getElementById(section) : null
    if (!target) return

    event.preventDefault()
    target.scrollIntoView({ behavior: scrollBehavior() })
    target.focus({ preventScroll: true })
    window.history.replaceState(window.history.state, '', `#${section}`)
  }

  return (
    <Link
      to={{ pathname: '/', hash: `#${section}` }}
      className={className}
      aria-current={current ? 'true' : undefined}
      onClick={handleClick}
    >
      {children}
    </Link>
  )
}
