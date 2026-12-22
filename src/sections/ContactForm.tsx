import { useState, type FormEvent } from 'react'
import { profile } from '../content/profile'
import { sendContactMessage, type ContactMessage } from '../lib/contact'

type Status = 'idle' | 'sending' | 'sent' | 'mail-app' | 'not-configured' | 'error'
type Errors = Partial<Record<keyof ContactMessage, string>>

const EMPTY: ContactMessage = { name: '', email: '', message: '' }

function validate({ name, email, message }: ContactMessage): Errors {
  const errors: Errors = {}
  if (!name.trim()) errors.name = 'Please add your name.'
  if (!email.trim()) errors.email = 'Please add your email so a reply can reach you.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'That email address looks incomplete.'
  if (message.trim().length < 10) errors.message = 'A few more words, please (at least 10 characters).'
  return errors
}

const STATUS_TEXT: Record<Exclude<Status, 'idle' | 'sending'>, string> = {
  sent: 'Thank you. Your message has been sent.',
  'mail-app': 'Your email app should now be open with the message filled in. Press send there to deliver it.',
  'not-configured':
    'Nothing was sent: contact delivery is not set up yet. Add your email in src/content/profile.ts or set VITE_CONTACT_ENDPOINT.',
  error: 'The message could not be sent. Please try again in a moment.',
}

export function ContactForm() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')

  const set = (field: keyof ContactMessage) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    if (status !== 'sending') setStatus('idle')
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    setStatus('sending')
    try {
      const result = await sendContactMessage(
        { name: values.name.trim(), email: values.email.trim(), message: values.message.trim() },
        profile.email,
      )
      setStatus(result)
      if (result === 'sent') setValues(EMPTY)
    } catch {
      setStatus('error')
    }
  }

  const field = (name: keyof ContactMessage) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange: set(name),
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  })

  const problem = (name: keyof ContactMessage) =>
    errors[name] && (
      <p className="field-error" id={`contact-${name}-error`}>
        {errors[name]}
      </p>
    )

  return (
    <form className="paper-form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="contact-name">Name</label>
        <input {...field('name')} autoComplete="name" />
        {problem('name')}
      </div>
      <div className="field">
        <label htmlFor="contact-email">Email</label>
        <input {...field('email')} type="email" autoComplete="email" />
        {problem('email')}
      </div>
      <div className="field">
        <label htmlFor="contact-message">Message</label>
        <textarea {...field('message')} rows={5} />
        {problem('message')}
      </div>
      <button type="submit" className="button button--solid" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
      <p className={`form-status form-status--${status}`} role="status">
        {status !== 'idle' && status !== 'sending' ? STATUS_TEXT[status] : ''}
      </p>
    </form>
  )
}
