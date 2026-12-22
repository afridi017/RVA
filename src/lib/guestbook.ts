/**
 * Guestbook storage. The default keeps notes in this browser only.
 * To share notes between visitors, implement `GuestbookStore` against your own
 * backend (with moderation) and export that instead.
 */
import type { Tone } from '../content/types'

export interface Note {
  id: string
  name: string
  message: string
  createdAt: string
  tone: Tone
}

export interface GuestbookStore {
  list(): Promise<Note[]>
  add(input: { name: string; message: string }): Promise<Note>
  remove(id: string): Promise<void>
}

const KEY = 'portfolio.guestbook.v1'
const TONES: Tone[] = ['marigold', 'blush', 'sky']

function isNote(value: unknown): value is Note {
  const note = value as Partial<Note> | null
  return (
    !!note &&
    typeof note.id === 'string' &&
    typeof note.name === 'string' &&
    typeof note.message === 'string' &&
    typeof note.createdAt === 'string' &&
    typeof note.tone === 'string'
  )
}

function read(): Note[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isNote) : []
  } catch {
    return []
  }
}

function write(notes: Note[]) {
  // Throws if storage is unavailable or full; callers show an error.
  window.localStorage.setItem(KEY, JSON.stringify(notes))
}

const localGuestbook: GuestbookStore = {
  async list() {
    return read()
  },
  async add({ name, message }) {
    const notes = read()
    const note: Note = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      message,
      createdAt: new Date().toISOString(),
      tone: TONES[notes.length % TONES.length],
    }
    write([note, ...notes].slice(0, 100))
    return note
  },
  async remove(id) {
    write(read().filter((note) => note.id !== id))
  },
}

export const guestbook: GuestbookStore = localGuestbook
