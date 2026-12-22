/**
 * Contact delivery. Three outcomes, none of them faked:
 * - 'sent'           your endpoint accepted the message
 * - 'mail-app'       no endpoint, so the visitor's email app was opened
 * - 'not-configured' no endpoint and the email is still the placeholder
 */
export interface ContactMessage {
  name: string
  email: string
  message: string
}

export type ContactResult = 'sent' | 'mail-app' | 'not-configured'

const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT?.trim()

export async function sendContactMessage(input: ContactMessage, to: string): Promise<ContactResult> {
  if (endpoint) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(input),
    })
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
    return 'sent'
  }

  if (!to || to.endsWith('@example.com')) return 'not-configured'

  const subject = `Portfolio message from ${input.name}`
  const body = `${input.message}\n\n— ${input.name} (${input.email})`
  window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  return 'mail-app'
}
