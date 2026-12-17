import { NextResponse } from 'next/server'
import { PREVIEW_COOKIE } from '@/lib/portal-preview'

export function GET() {
  const res = new NextResponse(null, { status: 302, headers: { Location: '/clients/login' } })
  res.cookies.set(PREVIEW_COOKIE, '', { path: '/', maxAge: 0 })
  return res
}
