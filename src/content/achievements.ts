import type { Award, Certificate } from './types'

/** Sample certificates. Set `image` to a scan in `public/` to replace the artwork. */
export const certificates: Certificate[] = [
  { id: 'frontend', title: 'Frontend fundamentals', issuer: 'Issuing organisation', date: '2026', art: 'tiles', tone: 'pine' },
  { id: 'a11y', title: 'Designing for accessibility', issuer: 'Issuing organisation', date: '2026', art: 'waves', tone: 'sky' },
  { id: 'git', title: 'Version control basics', issuer: 'Issuing organisation', date: '2025', art: 'orbit', tone: 'marigold' },
  { id: 'cloud', title: 'Cloud essentials', issuer: 'Issuing organisation', date: '2025', art: 'arches', tone: 'blush' },
]

export const awards: Award[] = [
  {
    id: 'hackathon',
    title: 'Hackathon finalist',
    event: 'Event name',
    year: '2026',
    detail: 'One line about what you built and why it stood out.',
  },
  {
    id: 'deans-list',
    title: "Dean's list",
    event: 'Your University',
    year: '2025',
    detail: 'The semester or achievement behind it.',
  },
  {
    id: 'open-source',
    title: 'Community contributor',
    event: 'Open-source project',
    year: '2025',
    detail: 'The fix or feature you are known for there.',
  },
]
