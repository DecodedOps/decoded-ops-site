import { NextRequest, NextResponse } from 'next/server'
import { PREVIEW_COOKIE, verifyPreviewToken } from '@/lib/portal-preview'

/** Opens a hub-minted read-only preview (decoded-ops-hub#457). Valid link: set the cookie for its remaining life and go to the dashboard. */
export function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')
  const p = verifyPreviewToken(token)
  if (!p || !token) {
    return new NextResponse('This preview link has expired or is not valid. Open it again from the hub.', {
      status: 401,
      headers: { 'Cache-Control': 'no-store' },
    })
  }
  // Relative redirect: behind the proxy req.nextUrl.origin is the container address, not the public host.
  const res = new NextResponse(null, { status: 302, headers: { Location: '/clients/dashboard' } })
  const proto = req.headers.get('x-forwarded-proto') ?? req.nextUrl.protocol.replace(':', '')
  res.cookies.set(PREVIEW_COOKIE, token, {
    httpOnly: true,
    secure: proto === 'https',
    sameSite: 'lax',
    path: '/',
    maxAge: Math.max(1, Math.floor(p.x - Date.now() / 1000)),
  })
  res.headers.set('Cache-Control', 'no-store')
  return res
}
