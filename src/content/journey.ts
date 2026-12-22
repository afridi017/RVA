import type { TimelineEntry } from './types'

/** Education and experience, newest first. Sample entries: replace them with yours. */
export const journey: TimelineEntry[] = [
  {
    id: 'degree',
    kind: 'study',
    title: "Bachelor's degree, your field",
    org: 'Your University',
    period: '2024 — now',
    summary: 'Focus areas, societies or coursework you are proud of.',
  },
  {
    id: 'intern',
    kind: 'work',
    title: 'Frontend intern',
    org: 'Company name',
    period: 'Summer 2026',
    summary: 'What you built, who used it, and one result you can point to.',
  },
  {
    id: 'society',
    kind: 'work',
    title: 'Society lead',
    org: 'Student developer club',
    period: '2025 — 2026',
    summary: 'Events you ran, people you mentored, things that grew because of you.',
  },
  {
    id: 'volunteer',
    kind: 'work',
    title: 'Volunteer',
    org: 'Community project',
    period: '2025',
    summary: 'A small line about the cause and your part in it.',
  },
  {
    id: 'college',
    kind: 'study',
    title: 'Intermediate / A-levels',
    org: 'Your College',
    period: '2022 — 2024',
    summary: 'Subjects, grades or a project worth mentioning.',
  },
]
