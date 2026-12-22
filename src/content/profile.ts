import type { Profile } from './types'

/**
 * Your identity. Everything here is placeholder text.
 * Put images in `public/` and point to them with a path such as "/images/me.jpg".
 */
export const profile: Profile = {
  name: 'Your Name',
  monogram: 'YN',
  headline: 'builds friendly, useful things for the web.',
  intro:
    'This is your two-line hello. Say who you are, what you are studying or doing right now, and the kind of problems you enjoy solving.',
  about: [
    'Use this space for a short story: how you got into building things, what you care about when you design, and what you want to learn next.',
    'A second paragraph works well for life outside the screen. The people reading this want to know who they would be working with.',
  ],
  location: 'Your city, Your country',
  availability: 'Open to internships and collaborations',
  email: 'you@example.com',
  portrait: '',
  cvUrl: '',
  heroImage: {
    src: '/art/hero-rooftop.webp',
    alt: 'Illustration of a rooftop desk with a laptop, a cup of chai, marigolds and a sleeping cat, with kites over the city at sunset.',
    width: 1268,
    height: 1900,
  },
  skills: ['Interface design', 'React', 'TypeScript', 'Accessibility', 'Illustration', 'Prototyping', 'Git'],
  socials: [
    { label: 'GitHub', handle: 'your-username', url: '' },
    { label: 'LinkedIn', handle: 'your-name', url: '' },
    { label: 'Instagram', handle: '@your.handle', url: '' },
  ],
}
