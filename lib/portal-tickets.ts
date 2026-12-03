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
