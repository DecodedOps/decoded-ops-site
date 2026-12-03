import { auth } from '@/auth'
import { NextRequest, NextResponse } from 'next/server'
import { hubFetch } from '@/lib/hub-fetch'
import { checkRaise, ticketClientId } from '@/lib/portal-tickets'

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
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = session.user as SessionUser
  const clientId = ticketClientId(user.clientId)
  if (!clientId || !user.email) {
    return NextResponse.json({ error: 'This account cannot raise tickets.' }, { status: 403 })
  }
  const hubUrl = process.env.HUB_API_URL
  if (!hubUrl) return NextResponse.json({ error: 'Hub not configured' }, { status: 503 })

  const checked = checkRaise(await req.json().catch(() => ({})))
  if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 })

  const res = await hubFetch(`${hubUrl}/api/public/client-tickets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      clientId,
      reporter_name: user.name || user.email,
      reporter_email: user.email,
      title: checked.title,
      details: checked.details,
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) return NextResponse.json({ error: data.error || 'The ticket could not be raised.' }, { status: 502 })
  return NextResponse.json({ ref: data.ref }, { status: 201 })
}
