import { NextRequest, NextResponse } from 'next/server'
import { hubFetch } from '@/lib/hub-fetch'
import { ticketCaller } from '@/lib/portal-ticket-route'
import { actionFailure } from '@/lib/portal-tickets'

/** Close one of the signed-in client's tickets, with an optional line saying why. */
export async function POST(req: NextRequest, ctx: { params: Promise<{ ref: string }> }) {
  const who = await ticketCaller((await ctx.params).ref, { write: true })
  if (!who.ok) return who.response
  const input = await req.json().catch(() => ({}))
  const reason = typeof input?.reason === 'string' ? input.reason.trim().slice(0, 500) : ''

  let res: Response
  try {
    res = await hubFetch(`${who.hubUrl}/api/public/client-tickets/${who.ref}/close`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-client-user': who.email },
      body: JSON.stringify({
        clientId: who.clientId,
        reporter_name: who.name,
        reporter_email: who.email,
        ...(reason ? { reason } : {}),
      }),
      signal: AbortSignal.timeout(15_000),
    })
  } catch {
    const f = actionFailure('close', who.ref, 502)
    return NextResponse.json({ error: f.error }, { status: f.status })
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const f = actionFailure('close', who.ref, res.status, data?.error, data?.reason)
    return NextResponse.json({ error: f.error }, { status: f.status })
  }
  return NextResponse.json({ ok: true })
}
