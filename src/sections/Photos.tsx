import { useState } from 'react'
import { Art } from '../components/Art'
import { Lightbox, type Slide } from '../components/Lightbox'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { photos } from '../content/gallery'

const slides: Slide[] = photos.map((photo) => ({
  id: photo.id,
  title: photo.caption,
  media: <Art art={photo.art} tone={photo.tone} image={photo.image} alt={photo.alt} className="slide-art" />,
}))

export function Photos() {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <section id="photos" className="section" tabIndex={-1} aria-labelledby="photos-title">
      <SectionHeading number="05" id="photos-title" title="Contact sheet" lede="Moments from the work and around it. Tap one to look closer." />

      <Reveal>
        <ul className="sheet">
          {photos.map((photo, index) => (
            <li key={photo.id} className={`sheet-item sheet-item--${photo.size}`}>
              <button type="button" onClick={() => setOpen(index)} aria-haspopup="dialog">
                <Art art={photo.art} tone={photo.tone} image={photo.image} alt={photo.alt} />
                <span className="sheet-caption">{photo.caption}</span>
              </button>
            </li>
          ))}
        </ul>
      </Reveal>

      <Lightbox label="Photo viewer" slides={slides} index={open} onIndexChange={setOpen} onClose={() => setOpen(null)} />
    </section>
  )
}
