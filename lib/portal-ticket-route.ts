import { getPortalSession } from '@/lib/portal-preview'
import { NextResponse } from 'next/server'
import { ticketClientId, validTicketRef } from '@/lib/portal-tickets'

interface SessionUser {
  name?: string | null
  email?: string | null
  clientId?: string
}

export type TicketCaller =
  | { ok: true; clientId: string; name: string; email: string; ref: string; hubUrl: string }
  | { ok: false; response: NextResponse }

/**
 * Who is calling a ticket route, and which ticket. The client and the reporter come from the signed-in
 * session only, never the request. Server only.
 */
export async function ticketCaller(refParam: string, opts: { write?: boolean } = {}): Promise<TicketCaller> {
  const fail = (error: string, status: number): TicketCaller => ({ ok: false, response: NextResponse.json({ error }, { status }) })
  const session = await getPortalSession()
  if (!session?.user) return fail('Unauthorized', 401)
  // A read-only preview (decoded-ops-hub#457) can read a ticket but never change one.
  if (opts.write && session.preview) return fail('Preview is read-only: nothing here reaches the client.', 403)
  const user = session.user as SessionUser
  const clientId = ticketClientId(user.clientId)
  if (!clientId || !user.email) return fail('This account cannot use tickets.', 403)
  if (!validTicketRef(refParam)) return fail('We could not find that ticket.', 404)
  const hubUrl = process.env.HUB_API_URL
  if (!hubUrl) return fail('Hub not configured', 503)
  return { ok: true, clientId, name: String(user.name || user.email), email: String(user.email), ref: refParam, hubUrl }
}
