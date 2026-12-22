import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

interface SectionHeadingProps {
  number: string
  id: string
  title: string
  lede?: ReactNode
}

export function SectionHeading({ number, id, title, lede }: SectionHeadingProps) {
  return (
    <Reveal className="section-heading">
      <p className="eyebrow">No. {number}</p>
      <h2 id={id}>{title}</h2>
      {lede && <p className="lede">{lede}</p>}
    </Reveal>
  )
}
