import { NextRequest, NextResponse } from 'next/server'
import { hubFetch } from '@/lib/hub-fetch'
import { ticketCaller } from '@/lib/portal-ticket-route'
import { SCREENSHOT_TYPES, validFileId } from '@/lib/portal-tickets'

/** A file on one of the signed-in client's tickets. The hub answers 404 for another company's. */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ ref: string; id: string }> }) {
  const { ref, id } = await ctx.params
  const who = await ticketCaller(ref)
  if (!who.ok) return who.response
  if (!validFileId(id)) return NextResponse.json({ error: 'We could not find that file.' }, { status: 404 })

  let res: Response
  try {
    res = await hubFetch(
      `${who.hubUrl}/api/public/client-tickets/${who.ref}/files/${encodeURIComponent(id)}?clientId=${encodeURIComponent(who.clientId)}`,
      { headers: { 'x-client-user': who.email }, signal: AbortSignal.timeout(30_000) },
    )
  } catch {
    return NextResponse.json({ error: 'We could not load that file just now. Please try again.' }, { status: 502 })
  }
  if (res.status === 404) return NextResponse.json({ error: 'We could not find that file.' }, { status: 404 })
  if (!res.ok || !res.body) return NextResponse.json({ error: 'We could not load that file just now. Please try again.' }, { status: 502 })

  // Images show in the browser; anything else downloads, so a file can never run as a page.
  const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
  const inline = SCREENSHOT_TYPES.includes(type)
  return new NextResponse(res.body, {
    headers: {
      'Content-Type': inline ? type : 'application/octet-stream',
      'Content-Disposition': inline ? 'inline' : 'attachment',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    },
  })
}
