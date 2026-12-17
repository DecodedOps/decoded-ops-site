import { NextRequest, NextResponse } from 'next/server'
import { hubFetch } from '@/lib/hub-fetch'
import { ticketCaller } from '@/lib/portal-ticket-route'
import { actionFailure } from '@/lib/portal-tickets'

/** Reopen one of the signed-in client's tickets closed in the last 14 days. */
export async function POST(_req: NextRequest, ctx: { params: Promise<{ ref: string }> }) {
  const who = await ticketCaller((await ctx.params).ref, { write: true })
  if (!who.ok) return who.response

  let res: Response
  try {
    res = await hubFetch(`${who.hubUrl}/api/public/client-tickets/${who.ref}/reopen`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-client-user': who.email },
      body: JSON.stringify({ clientId: who.clientId, reporter_name: who.name, reporter_email: who.email }),
      signal: AbortSignal.timeout(15_000),
    })
  } catch {
    const f = actionFailure('reopen', who.ref, 502)
    return NextResponse.json({ error: f.error }, { status: f.status })
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const f = actionFailure('reopen', who.ref, res.status, data?.error, data?.reason)
    return NextResponse.json({ error: f.error }, { status: f.status })
  }
  return NextResponse.json({ ok: true })
}
