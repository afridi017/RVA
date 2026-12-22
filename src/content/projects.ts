import type { Project } from './types'

/**
 * Sample projects so the layout has something to show. Replace them with real ones.
 * `slug` becomes the page address: /work/<slug>
 */
export const projects: Project[] = [
  {
    slug: 'chai-tab',
    title: 'Chai Tab',
    year: '2026',
    category: 'Mobile',
    summary: 'A tiny bill-splitting app for friends who always order one more round.',
    description: [
      'This is a sample case study. Start with the problem in plain words: who had it, when it happened, and why the usual workarounds were annoying.',
      'Then walk through what you tried, what you changed after people used it, and what you would do differently next time.',
    ],
    role: 'Design and development',
    stack: ['React Native', 'TypeScript', 'SQLite'],
    highlights: [
      'Splits uneven orders without a calculator',
      'Works fully offline',
      'Large tap targets for one-handed use',
    ],
    links: [],
    art: 'arches',
    tone: 'tomato',
    sample: true,
  },
  {
    slug: 'rooftop-radio',
    title: 'Rooftop Radio',
    year: '2026',
    category: 'Web',
    summary: 'A calm study-music player with rooms you can share with classmates.',
    description: [
      'This is a sample case study. Describe the audience and the moment you designed for, for example late-night revision during exam week.',
      'Explain one technical decision you made and the trade-off behind it. Recruiters like seeing how you think.',
    ],
    role: 'Solo developer',
    stack: ['React', 'Web Audio API', 'Vite'],
    highlights: ['Shareable listening rooms', 'Keyboard shortcuts for every control', 'Small, fast bundle'],
    links: [],
    art: 'sunburst',
    tone: 'pine',
    sample: true,
  },
  {
    slug: 'route-22',
    title: 'Route 22',
    year: '2025',
    category: 'Design',
    summary: 'A wayfinding concept that makes a busy bus stop readable at a glance.',
    description: [
      'This is a sample case study. Design projects benefit from showing the before and after, plus the constraints you worked within.',
      'Add photos of sketches, prototypes or testing sessions to tell the story visually.',
    ],
    role: 'Research and visual design',
    stack: ['Figma', 'Field interviews'],
    highlights: ['Colour-coded route strips', 'Readable from across the road', 'Bilingual signage layout'],
    links: [],
    art: 'stairs',
    tone: 'marigold',
    sample: true,
  },
  {
    slug: 'kite-notes',
    title: 'Kite Notes',
    year: '2025',
    category: 'Web',
    summary: 'Markdown notes that stay on your own device unless you choose to share them.',
    description: [
      'This is a sample case study. Say what made this project worth building and what you learned while doing it.',
      'End with the current state: live, paused, or an experiment you have since outgrown.',
    ],
    role: 'Design and development',
    stack: ['TypeScript', 'IndexedDB', 'Service workers'],
    highlights: ['Installable and offline-first', 'Instant full-text search', 'Plain Markdown export'],
    links: [],
    art: 'orbit',
    tone: 'sky',
    sample: true,
  },
]
