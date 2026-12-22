/** Shared shapes for everything you can edit in `src/content/`. */

export type ArtStyle = 'sunburst' | 'arches' | 'tiles' | 'waves' | 'orbit' | 'stairs'
export type Tone = 'marigold' | 'tomato' | 'pine' | 'sky' | 'blush'

/** Generated placeholder artwork, shown until you set an `image` path. */
export interface Artwork {
  art: ArtStyle
  tone: Tone
  /** Path to a file in `public/`, e.g. "/images/my-project.jpg". */
  image?: string
}

export interface Social {
  label: string
  handle: string
  /** Leave empty until you have a real link. */
  url: string
}

export interface Profile {
  name: string
  monogram: string
  headline: string
  intro: string
  about: string[]
  location: string
  availability: string
  email: string
  portrait?: string
  cvUrl?: string
  heroImage: { src: string; alt: string; width: number; height: number }
  skills: string[]
  socials: Social[]
}

export interface TimelineEntry {
  id: string
  kind: 'study' | 'work'
  title: string
  org: string
  period: string
  summary: string
}

export interface Project extends Artwork {
  slug: string
  title: string
  year: string
  category: 'Web' | 'Mobile' | 'Design'
  summary: string
  description: string[]
  role: string
  stack: string[]
  highlights: string[]
  links: { label: string; url: string }[]
  sample?: boolean
}

export interface Certificate extends Artwork {
  id: string
  title: string
  issuer: string
  date: string
}

export interface Award {
  id: string
  title: string
  event: string
  year: string
  detail: string
}

export interface Photo extends Artwork {
  id: string
  caption: string
  alt: string
  size: 'square' | 'tall' | 'wide'
}
