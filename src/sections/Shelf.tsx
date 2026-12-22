import { useCallback, useEffect, useRef, useState } from 'react'
import { Art } from '../components/Art'
import { Lightbox, type Slide } from '../components/Lightbox'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { awards, certificates } from '../content/achievements'
import { scrollBehavior } from '../lib/motion'

const slides: Slide[] = certificates.map((certificate) => ({
  id: certificate.id,
  title: certificate.title,
  caption: `${certificate.issuer} · ${certificate.date}`,
  media: certificate.image ? (
    <img src={certificate.image} alt={`${certificate.title} certificate`} />
  ) : (
    <div className="certificate-mock">
      <Art art={certificate.art} tone={certificate.tone} />
      <div className="certificate-sheet">
        <p className="eyebrow">Certificate of completion</p>
        <p className="certificate-name">{certificate.title}</p>
        <p>
          {certificate.issuer} · {certificate.date}
        </p>
        <p className="certificate-hint">Placeholder. Add a scan with the image field.</p>
      </div>
    </div>
  ),
}))

export function Shelf() {
  const [open, setOpen] = useState<number | null>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })

  const measure = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    setEdges({
      start: track.scrollLeft <= 2,
      end: track.scrollLeft + track.clientWidth >= track.scrollWidth - 2,
    })
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const resize = new ResizeObserver(measure)
    resize.observe(track)
    track.addEventListener('scroll', measure, { passive: true })
    return () => {
      resize.disconnect()
      track.removeEventListener('scroll', measure)
    }
  }, [measure])

  const scrollTrack = (direction: 1 | -1) => {
    const track = trackRef.current
    track?.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: scrollBehavior() })
  }

  const overflowing = !(edges.start && edges.end)

  return (
    <section id="shelf" className="section" tabIndex={-1} aria-labelledby="shelf-title">
      <SectionHeading number="04" id="shelf-title" title="The shelf" lede="Certificates and awards worth keeping." />

      <div className="shelf-head">
        <h3>
          Certificates <span className="count">{certificates.length}</span>
        </h3>
        {overflowing && (
          <div className="shelf-controls">
            <button type="button" className="icon-button" onClick={() => scrollTrack(-1)} disabled={edges.start} aria-label="Scroll certificates back">
              ←
            </button>
            <button type="button" className="icon-button" onClick={() => scrollTrack(1)} disabled={edges.end} aria-label="Scroll certificates forward">
              →
            </button>
          </div>
        )}
      </div>

      <ul className="tickets" ref={trackRef}>
        {certificates.map((certificate, index) => (
          <li key={certificate.id}>
            <button type="button" className="ticket" onClick={() => setOpen(index)} aria-haspopup="dialog">
              <Art art={certificate.art} tone={certificate.tone} image={certificate.image} className="ticket-art" />
              <span className="ticket-stub">
                <strong>{certificate.title}</strong>
                <span>
                  {certificate.issuer} · {certificate.date}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="shelf-head">
        <h3>
          Awards <span className="count">{awards.length}</span>
        </h3>
      </div>
      <ol className="awards">
        {awards.map((award, index) => (
          <li key={award.id}>
            <Reveal className="award" delay={index * 80}>
              <span className="rosette" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h4>{award.title}</h4>
                <p className="meta">
                  {award.event} · {award.year}
                </p>
              </div>
              <p className="award-detail">{award.detail}</p>
            </Reveal>
          </li>
        ))}
      </ol>

      <Lightbox label="Certificate viewer" slides={slides} index={open} onIndexChange={setOpen} onClose={() => setOpen(null)} />
    </section>
  )
}
