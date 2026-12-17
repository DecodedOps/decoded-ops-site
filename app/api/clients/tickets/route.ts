import { auth } from '@/auth'
import { previewWriteBlock } from '@/lib/portal-preview'
import { NextRequest, NextResponse } from 'next/server'
import { hubFetch } from '@/lib/hub-fetch'
import { checkRaise, checkScreenshots, raiseFailure, ticketClientId } from '@/lib/portal-tickets'

interface SessionUser {
  name?: string | null
  email?: string | null
  clientId?: string
}

/**
 * Raise a support ticket from the client portal. The client and the reporter
 * come from the signed-in session, never from the request, so a client can
 * only ever raise against their own account (hubFetch adds the hub key).
 */
export async function POST(req: NextRequest) {
  { const blocked = await previewWriteBlock(); if (blocked) return blocked }
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as SessionUser
  const clientId = ticketClientId(user.clientId)
  if (!clientId || !user.email) {
    return NextResponse.json({ error: 'This account cannot raise tickets.' }, { status: 403 })
  }
  const hubUrl = process.env.HUB_API_URL
  if (!hubUrl) return NextResponse.json({ error: 'Hub not configured' }, { status: 503 })

  // JSON, or multipart when the browser sent screenshots (up to 5, card #440).
  let input: Record<string, unknown> = {}
  let files: File[] = []
  if ((req.headers.get('content-type') || '').includes('multipart/form-data')) {
    const form = await req.formData().catch(() => null)
    if (form) {
      input = { title: form.get('title'), details: form.get('details'), urgency: form.get('urgency') }
      files = form.getAll('file').filter((f): f is File => f instanceof File && f.size > 0)
    }
  } else {
    input = await req.json().catch(() => ({}))
  }
  const checked = checkRaise(input)
  if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 })
  if (files.length) {
    const problem = checkScreenshots(files)
    if (problem) return NextResponse.json({ error: problem }, { status: 400 })
  }

  const fields = {
    clientId,
    reporter_name: String(user.name || user.email),
    reporter_email: String(user.email),
    title: checked.title,
    details: checked.details,
    urgency: checked.urgency,
  }

  let res: Response
  try {
    if (files.length) {
      const body = new FormData()
      for (const [k, v] of Object.entries(fields)) body.append(k, v)
      for (const file of files) body.append('file', file, file.name)
      res = await hubFetch(`${hubUrl}/api/public/client-tickets`, {
        method: 'POST',
        body,
        signal: AbortSignal.timeout(60_000),
      })
    } else {
      res = await hubFetch(`${hubUrl}/api/public/client-tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
        signal: AbortSignal.timeout(15_000),
      })
    }
  } catch {
    const f = raiseFailure(502)
    return NextResponse.json({ error: f.error }, { status: f.status })
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const f = raiseFailure(res.status, data?.error)
    return NextResponse.json({ error: f.error }, { status: f.status })
  }
  return NextResponse.json(
    data.attachment === 'failed' ? { ref: data.ref, attachment: 'failed' } : { ref: data.ref },
    { status: 201 },
  )
}
