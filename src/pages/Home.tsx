import { profile } from '../content/profile'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { About } from '../sections/About'
import { Contact } from '../sections/Contact'
import { Guestbook } from '../sections/Guestbook'
import { Hero } from '../sections/Hero'
import { Journey } from '../sections/Journey'
import { Marquee } from '../sections/Marquee'
import { Photos } from '../sections/Photos'
import { Shelf } from '../sections/Shelf'
import { Work } from '../sections/Work'

export function Home() {
  useDocumentTitle(`${profile.name} — Portfolio`)

  return (
    <>
      <Hero />
      <Marquee />
      <Work />
      <About />
      <Journey />
      <Shelf />
      <Photos />
      <Contact />
      <Guestbook />
    </>
  )
}
