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
  raisedBy?: string
  raisedOn?: string
  need?: string
}

export interface HubTicketCounts {
  open: number
  closed: number
  withUs: number
  waitingOnYou: number
  fixed30: number
}

export interface PortalTicketList {
  open: PortalTicket[]
  recent: PortalTicket[]
  closed?: PortalTicket[]
  counts?: Partial<HubTicketCounts>
}

export const EMPTY_TICKETS: PortalTicketList = { open: [], recent: [] }

export const WAITING_STAGE = 'Waiting on you'

/** Counts for the summary line and tabs. A field is undefined when it cannot be known, so the page leaves it out. */
export interface TicketCounts {
  open: number
  withUs: number
  waitingOnYou: number
  fixed30?: number
  closed?: number
}

const isCount = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0

/** Uses the hub's counts when it sent them, otherwise works them out from the lists. */
export function ticketCounts(list: PortalTicketList): TicketCounts {
  const c = list.counts ?? {}
  const waitingOnYou = isCount(c.waitingOnYou) ? c.waitingOnYou : list.open.filter((t) => t.stage === WAITING_STAGE).length
  const open = isCount(c.open) ? c.open : list.open.length
  const withUs = isCount(c.withUs) ? c.withUs : Math.max(0, open - waitingOnYou)
  const fixed30 = isCount(c.fixed30) ? c.fixed30 : list.recent.length
  const closed = isCount(c.closed) ? c.closed : Array.isArray(list.closed) ? list.closed.length : undefined
  return { open, withUs, waitingOnYou, fixed30, closed }
}

/** Reads the hub's answer defensively: a missing or odd field becomes empty, never a crash. */
export function parseTicketList(data: unknown): PortalTicketList {
  const d = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>
  const arr = (v: unknown): PortalTicket[] => (Array.isArray(v) ? (v as PortalTicket[]) : [])
  const out: PortalTicketList = { open: arr(d.open), recent: arr(d.recent) }
  if (Array.isArray(d.closed)) out.closed = arr(d.closed)
  if (d.counts && typeof d.counts === 'object') out.counts = d.counts as Partial<HubTicketCounts>
  return out
}

export const URGENCIES = ['can-wait', 'this-week', 'stopping-us'] as const
export type Urgency = (typeof URGENCIES)[number]
export const DEFAULT_URGENCY: Urgency = 'this-week'

export const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024
export const SCREENSHOT_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']

export const MAX_SCREENSHOTS = 5
export const MAX_SCREENSHOTS_TOTAL_BYTES = 20 * 1024 * 1024

/** A plain reason the set of images cannot go together, or null when it is fine (card #440). */
export function checkScreenshots(files: { type: string; size: number }[]): string | null {
  if (files.length > MAX_SCREENSHOTS) return `Add up to ${MAX_SCREENSHOTS} images.`
  for (const f of files) {
    const problem = checkScreenshot(f)
    if (problem) return problem
  }
  if (files.reduce((n, f) => n + f.size, 0) > MAX_SCREENSHOTS_TOTAL_BYTES) return 'Those images come to over 20 MB together. Please use fewer or smaller ones.'
  return null
}

/** A plain reason the file cannot go, or null when it is fine. */
export function checkScreenshot(file: { type: string; size: number }): string | null {
  if (!SCREENSHOT_TYPES.includes(file.type)) return 'Add a png, jpg, webp or gif image.'
  if (file.size > MAX_SCREENSHOT_BYTES) return 'That image is over 5 MB. Please use a smaller one.'
  return null
}

/** Trims and checks a raise from the portal form. Returns the cleaned values or the reason it cannot go. */
export function checkRaise(input: { title?: unknown; details?: unknown; urgency?: unknown }):
  | { ok: true; title: string; details: string; urgency: Urgency }
  | { ok: false; error: string } {
  const title = typeof input.title === 'string' ? input.title.trim() : ''
  const details = typeof input.details === 'string' ? input.details.trim() : ''
  if (!title) return { ok: false, error: 'Add a short title.' }
  if (title.length > 140) return { ok: false, error: 'Keep the title under 140 characters.' }
  if (!details) return { ok: false, error: 'Tell us what is happening.' }
  if (details.length > 8000) return { ok: false, error: 'That is too long; attach the rest to an email.' }
  let urgency: Urgency = DEFAULT_URGENCY
  if (input.urgency !== undefined && input.urgency !== null && input.urgency !== '') {
    if (!(URGENCIES as readonly string[]).includes(input.urgency as string)) return { ok: false, error: 'Pick how urgent it is.' }
    urgency = input.urgency as Urgency
  }
  return { ok: true, title, details, urgency }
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

/** The hub's date text for an open ticket, as the portal words it: "Expected Fri 4 Dec", or words such as "Date to follow" as sent. */
export function expectedText(when: string | undefined | null): string {
  const text = (when ?? '').replace(/\s+expected$/i, '').trim()
  if (!text) return ''
  if (/^expected\b/i.test(text)) return text
  return /\d/.test(text) ? `Expected ${text.replace(/^Today/, 'today')}` : text
}

/** A finished ticket's right-hand text: "Fixed and live 27 Nov", "Closed 19 Nov". */
export function finishedText(t: { stage: string; when: string }): string {
  const when = (t.when ?? '').trim()
  if (!when) return t.stage
  // The hub's older list already words it ("Closed 6 Dec", "Live 3 Dec").
  if (/^[A-Za-z]/.test(when) && /\d/.test(when) && !/^\d/.test(when) && !/^(mon|tue|wed|thu|fri|sat|sun)\b/i.test(when)) return when
  return `${t.stage} ${when}`
}

/** The latest few finished tickets for the open view, newest first, and whether there are more. */
export function recentlyFinished(list: PortalTicketList, shown = 5): { rows: PortalTicket[]; more: boolean } {
  // `closed` is newest first; the older `recent` list has no promised order, so it is only the fallback.
  const source = Array.isArray(list.closed) ? list.closed : list.recent
  return { rows: source.slice(0, shown), more: source.length > shown }
}


/** A ticket reference as the hub words it. Checked before it goes into a hub URL. */
export const TICKET_REF_RE = /^SUP-\d{1,8}$/
export const validTicketRef = (ref: unknown): ref is string => typeof ref === 'string' && TICKET_REF_RE.test(ref)

/** A hub file id, checked before it goes into a hub URL. */
export const validFileId = (id: unknown): id is string => typeof id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(id)

/** A request id the hub accepts (8 to 64 letters, digits or hyphens). */
export const validRequestId = (id: unknown): id is string => typeof id === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(id)

export interface TicketFile {
  id: string
  name: string
  type: string
  size: number
}

export interface TicketMessage {
  id: string
  from: 'client' | 'us' | 'event'
  name: string
  at: string
  text: string
  files: TicketFile[]
}

export interface PortalTicketDetail extends PortalTicket {
  raisedAt?: string
  urgency?: string
  closedAt: string | null
  messages: TicketMessage[]
  canReply: boolean
  canClose: boolean
  canReopen: boolean
  reopenUntil: string | null
}

const str = (v: unknown): string => (typeof v === 'string' ? v : '')

/** Reads the hub's one-ticket answer defensively. Returns null when it is not a ticket at all. */
export function parseTicketDetail(data: unknown): PortalTicketDetail | null {
  if (!data || typeof data !== 'object') return null
  const d = data as Record<string, unknown>
  if (!validTicketRef(d.ref)) return null
  const messages: TicketMessage[] = (Array.isArray(d.messages) ? d.messages : [])
    .filter((m): m is Record<string, unknown> => !!m && typeof m === 'object')
    .map((m) => ({
      id: String(m.id ?? ''),
      from: m.from === 'client' || m.from === 'event' ? m.from : 'us',
      name: str(m.name),
      at: str(m.at),
      text: str(m.text),
      files: (Array.isArray(m.files) ? m.files : [])
        .filter((f): f is Record<string, unknown> => !!f && typeof f === 'object' && validFileId((f as Record<string, unknown>).id))
        .map((f) => ({ id: String(f.id), name: str(f.name) || 'attachment', type: str(f.type), size: typeof f.size === 'number' ? f.size : 0 })),
    }))
  return {
    ref: d.ref,
    title: str(d.title),
    stage: str(d.stage),
    when: str(d.when),
    open: d.open === true,
    raisedBy: str(d.raisedBy) || undefined,
    raisedOn: str(d.raisedOn) || undefined,
    need: str(d.need) || undefined,
    raisedAt: str(d.raisedAt) || undefined,
    urgency: str(d.urgency) || undefined,
    closedAt: str(d.closedAt) || null,
    messages,
    canReply: d.canReply === true,
    canClose: d.canClose === true,
    canReopen: d.canReopen === true,
    reopenUntil: str(d.reopenUntil) || null,
  }
}

export type TicketAction = 'reply' | 'close' | 'reopen'

/** What the portal tells the user when the hub refuses or fails a reply, close or reopen. */
export function actionFailure(
  action: TicketAction,
  ref: string,
  status: number,
  hubError?: unknown,
  reason?: unknown,
): { status: number; error: string } {
  if (status === 409 && reason === 'reopen_expired') {
    return { status: 409, error: `This ticket was closed more than 14 days ago. Please raise a new ticket and mention ${ref}.` }
  }
  const hubText = typeof hubError === 'string' && hubError.trim() ? hubError.trim() : ''
  if (status === 404) return { status: 404, error: 'We could not find that ticket.' }
  if (status === 429) return { status: 429, error: 'Too many requests. Please wait a minute and try again.' }
  if (status === 409) return { status: 409, error: hubText || 'This ticket has changed since you opened it. Please refresh the page.' }
  if (status === 400 || status === 413) {
    return { status, error: hubText || `We could not ${action} this ticket. Please check it and try again.` }
  }
  return { status: 502, error: `We could not reach the support desk. Please try again, or email ${SUPPORT_EMAIL}.` }
}
