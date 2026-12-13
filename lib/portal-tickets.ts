/**
 * Client portal tickets: the shape the hub returns for the signed-in client,
 * and the raise-a-ticket checks. Pure, so it is tested on its own.
 */

export interface PortalTicket {
  ref: string
  title: string
  stage: string
  when: string
  open: boolean
}

export interface PortalTicketList {
  open: PortalTicket[]
  recent: PortalTicket[]
}

export const EMPTY_TICKETS: PortalTicketList = { open: [], recent: [] }

/** Trims and checks a raise from the portal form. Returns the cleaned values or the reason it cannot go. */
export function checkRaise(input: { title?: unknown; details?: unknown }):
  | { ok: true; title: string; details: string }
  | { ok: false; error: string } {
  const title = typeof input.title === 'string' ? input.title.trim() : ''
  const details = typeof input.details === 'string' ? input.details.trim() : ''
  if (!title) return { ok: false, error: 'Add a short title.' }
  if (title.length > 140) return { ok: false, error: 'Keep the title under 140 characters.' }
  if (!details) return { ok: false, error: 'Tell us what is happening.' }
  if (details.length > 8000) return { ok: false, error: 'That is too long; attach the rest to an email.' }
  return { ok: true, title, details }
}

/** Only portal users tied to one client can see or raise tickets ('admin' and unset cannot). */
export function ticketClientId(clientId: string | undefined | null): string | null {
  if (!clientId || clientId === 'admin' || clientId === 'client') return null
  return /^[a-z0-9-]{1,80}$/.test(clientId) ? clientId : null
}

export const SUPPORT_EMAIL = 'support@decodedops.co.uk'

/** What the portal tells the user when the hub refuses or fails a raise. */
export function raiseFailure(status: number, hubError?: unknown): { status: number; error: string } {
  if (status === 404) {
    return { status: 403, error: `This login is not linked to a company yet, so it cannot raise tickets. Email ${SUPPORT_EMAIL} and we will sort it.` }
  }
  if (status === 429) return { status: 429, error: 'Too many requests. Please wait a minute and try again.' }
  if (status === 400) {
    const text = typeof hubError === 'string' && hubError.trim() ? hubError.trim() : 'The ticket could not be raised. Please check it and try again.'
    return { status: 400, error: text }
  }
  return { status: 502, error: `We could not reach the support desk. Please try again, or email ${SUPPORT_EMAIL}.` }
}
