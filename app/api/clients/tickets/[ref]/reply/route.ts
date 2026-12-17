import { randomUUID } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { hubFetch } from '@/lib/hub-fetch'
import { ticketCaller } from '@/lib/portal-ticket-route'
import { actionFailure, checkScreenshots, validRequestId } from '@/lib/portal-tickets'

/** Reply to one of the signed-in client's tickets, with up to 5 images (hub card #456). */
export async function POST(req: NextRequest, ctx: { params: Promise<{ ref: string }> }) {
  const who = await ticketCaller((await ctx.params).ref, { write: true })
  if (!who.ok) return who.response

  let message = ''
  let requestId: unknown
  let files: File[] = []
  if ((req.headers.get('content-type') || '').includes('multipart/form-data')) {
    const form = await req.formData().catch(() => null)
    if (form) {
      message = String(form.get('message') ?? '').trim()
      requestId = form.get('request_id')
      files = form.getAll('file').filter((f): f is File => f instanceof File && f.size > 0)
    }
  } else {
    const body = await req.json().catch(() => ({}))
    message = typeof body?.message === 'string' ? body.message.trim() : ''
    requestId = body?.request_id
  }
  if (!message) return NextResponse.json({ error: 'Write your reply first.' }, { status: 400 })
  if (message.length > 8000) return NextResponse.json({ error: 'That is too long; attach the rest to an email.' }, { status: 400 })
  const problem = checkScreenshots(files)
  if (problem) return NextResponse.json({ error: problem }, { status: 400 })

  // The browser sends one id per form open so a double click is one reply; otherwise make one here.
  const body = new FormData()
  body.append('clientId', who.clientId)
  body.append('message', message)
  body.append('reporter_name', who.name)
  body.append('reporter_email', who.email)
  body.append('request_id', validRequestId(requestId) ? requestId : randomUUID())
  for (const file of files) body.append('file', file, file.name)

  let res: Response
  try {
    res = await hubFetch(`${who.hubUrl}/api/public/client-tickets/${who.ref}/reply`, {
      method: 'POST',
      headers: { 'x-client-user': who.email },
      body,
      signal: AbortSignal.timeout(60_000),
    })
  } catch {
    const f = actionFailure('reply', who.ref, 502)
    return NextResponse.json({ error: f.error }, { status: f.status })
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const f = actionFailure('reply', who.ref, res.status, data?.error, data?.reason)
    return NextResponse.json({ error: f.error }, { status: f.status })
  }
  return NextResponse.json({ ok: true })
}
