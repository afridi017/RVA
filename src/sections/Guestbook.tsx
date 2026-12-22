import { useEffect, useState, type FormEvent } from 'react'
import { Reveal } from '../components/Reveal'
import { guestbook, type Note } from '../lib/guestbook'

const MAX_MESSAGE = 240

const formatDate = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' })

export function Guestbook() {
  const [notes, setNotes] = useState<Note[]>([])
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    guestbook.list().then(setNotes)
  }, [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !message.trim()) {
      setError('Add both your name and a note.')
      return
    }
    try {
      await guestbook.add({ name: name.trim(), message: message.trim() })
      setNotes(await guestbook.list())
      setMessage('')
      setError('')
    } catch {
      setError('This browser would not save the note (storage may be blocked or full).')
    }
  }

  const remove = async (id: string) => {
    try {
      await guestbook.remove(id)
      setNotes(await guestbook.list())
    } catch {
      setError('This browser would not update the saved notes.')
    }
  }

  return (
    <section id="guestbook" className="section" aria-labelledby="guestbook-title">
      <Reveal className="section-heading">
        <p className="eyebrow">Postscript</p>
        <h2 id="guestbook-title">Guestbook</h2>
        <p className="lede">Leave a note. For now, notes are saved only in this browser.</p>
      </Reveal>

      <form className="paper-form guestbook-form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="note-name">Your name</label>
          <input id="note-name" value={name} maxLength={40} onChange={(event) => setName(event.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="note-message">
            Note{' '}
            <span className="counter">
              {message.length}/{MAX_MESSAGE}
            </span>
          </label>
          <input id="note-message" value={message} maxLength={MAX_MESSAGE} onChange={(event) => setMessage(event.target.value)} />
        </div>
        <button type="submit" className="button">
          Pin note
        </button>
        <p className="field-error" role="alert">
          {error}
        </p>
      </form>

      {notes.length === 0 ? (
        <p className="empty-state">No notes yet. Be the first to pin one.</p>
      ) : (
        <ul className="notes">
          {notes.map((note) => (
            <li key={note.id} className={`note note--${note.tone}`}>
              <p>{note.message}</p>
              <footer>
                <strong>{note.name}</strong>
                <time dateTime={note.createdAt}>{formatDate.format(new Date(note.createdAt))}</time>
                <button type="button" className="text-button" onClick={() => remove(note.id)} aria-label={`Remove note from ${note.name}`}>
                  Remove
                </button>
              </footer>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
