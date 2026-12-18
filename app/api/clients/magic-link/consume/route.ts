import { NextRequest, NextResponse } from 'next/server'
import { AuthError } from 'next-auth'
import { signIn } from '@/auth'
import { magicLinkRatelimit } from '@/lib/rate-limit'
import { readMagicToken } from '@/lib/portal-magic-link'

// One message for every failure (expired, used, wrong): the page gives no detail on which.
function bad() {
  return NextResponse.json({ error: 'This link has expired or has already been used.' }, { status: 400 })
}

// The Continue button posts here. This is the only place a link is used up.
export async function POST(req: NextRequest) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-real-ip') ||
    'unknown'
  const limiter = magicLinkRatelimit()
  if (limiter) {
    const { success } = await limiter.limit(`consume:${ip}`)
    if (!success) {
      return NextResponse.json({ error: 'Too many attempts. Please wait 15 minutes and try again.' }, { status: 429 })
    }
  }

  let body: { token?: unknown }
  try {
    body = await req.json()
  } catch {
    return bad()
  }
  const token = readMagicToken(body?.token)
  if (!token) return bad()

  try {
    const result = await signIn('magic-link', { token, redirect: false })
    if (result?.error) return bad()
    return NextResponse.json({ ok: true, redirectTo: '/clients/dashboard' })
  } catch (error) {
    if (error instanceof AuthError) return bad()
    console.error('[magic-link consume] failed:', (error as Error)?.message)
    return NextResponse.json({ error: 'Service unavailable. Please try again.' }, { status: 503 })
  }
}
