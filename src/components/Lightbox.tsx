import { useEffect, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

export interface Slide {
  id: string
  title: string
  caption?: string
  media: ReactNode
}

interface LightboxProps {
  label: string
  slides: Slide[]
  index: number | null
  onIndexChange: (index: number) => void
  onClose: () => void
}

/**
 * A modal viewer built on <dialog>, which provides focus trapping, Escape to
 * close and focus restoration. Arrow keys and swipes move between slides.
 */
export function Lightbox({ label, slides, index, onIndexChange, onClose }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const swipeStart = useRef<number | null>(null)
  const open = index !== null
  const slide = index === null ? null : slides[index]

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const step = (delta: number) => {
    if (index === null) return
    onIndexChange((index + delta + slides.length) % slides.length)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft') step(-1)
    if (event.key === 'ArrowRight') step(1)
  }

  const onPointerDown = (event: PointerEvent) => {
    swipeStart.current = event.clientX
  }

  const onPointerUp = (event: PointerEvent) => {
    if (swipeStart.current === null) return
    const distance = event.clientX - swipeStart.current
    swipeStart.current = null
    if (Math.abs(distance) > 48) step(distance > 0 ? -1 : 1)
  }

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label={label}
      onClose={onClose}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close()
      }}
    >
      {slide && index !== null && (
        <div className="lightbox-body">
          <div className="lightbox-media" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
            {slide.media}
          </div>
          <div className="lightbox-bar">
            <div aria-live="polite">
              <p className="lightbox-title">{slide.title}</p>
              <p className="lightbox-caption">
                {slide.caption ? `${slide.caption} · ` : ''}
                {index + 1} of {slides.length}
              </p>
            </div>
            <div className="lightbox-controls">
              <button type="button" className="icon-button" onClick={() => step(-1)} aria-label="Previous">
                ←
              </button>
              <button type="button" className="icon-button" onClick={() => step(1)} aria-label="Next">
                →
              </button>
              <button type="button" className="icon-button" onClick={() => dialogRef.current?.close()} aria-label="Close" autoFocus>
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}
