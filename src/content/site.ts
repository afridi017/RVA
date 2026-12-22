/** Home page sections, in page order. Used by the header and footer navigation. */
export const sections = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'journey', label: 'Journey' },
  { id: 'shelf', label: 'Shelf' },
  { id: 'photos', label: 'Photos' },
  { id: 'contact', label: 'Contact' },
] as const

export const sectionIds: readonly string[] = sections.map((section) => section.id)
