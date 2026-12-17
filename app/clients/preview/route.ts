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
  const res = NextResponse.redirect(new URL('/clients/dashboard', req.nextUrl.origin))
  res.cookies.set(PREVIEW_COOKIE, token, {
    httpOnly: true,
    secure: req.nextUrl.protocol === 'https:',
    sameSite: 'lax',
    path: '/',
    maxAge: Math.max(1, Math.floor(p.x - Date.now() / 1000)),
  })
  res.headers.set('Cache-Control', 'no-store')
  return res
}
