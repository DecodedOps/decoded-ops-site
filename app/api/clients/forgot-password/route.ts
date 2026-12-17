import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/supabase'
import { forgotPasswordRatelimit } from '@/lib/rate-limit'
import { getAuthSecret, makeSetPasswordToken } from '@/lib/portal-invite'
import { sendEmail } from '@/lib/email'

const SAME_ANSWER = 'If that email has a portal login, we have sent a link.'
const LINK_TTL_SECONDS = 60 * 60

function same() {
  return NextResponse.json({ ok: true, message: SAME_ANSWER })
}

// Never from the request: a forged Host header must not decide where the link points.
function siteOrigin(): string {
  const configured = process.env.NEXTAUTH_URL || process.env.AUTH_URL
  if (configured) {
    try {
      return new URL(configured).origin
    } catch {
      /* fall through */
    }
  }
  return 'https://decodedops.co.uk'
}

export async function POST(req: NextRequest) {
  let body: { email?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  }
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  }

  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-real-ip') ||
    'unknown'

  const limiter = forgotPasswordRatelimit()
  if (limiter) {
    const [byIp, byEmail] = await Promise.all([limiter.limit(`ip:${ip}`), limiter.limit(`email:${email}`)])
    if (!byIp.success || !byEmail.success) {
      return NextResponse.json({ error: 'Too many attempts. Please wait 15 minutes and try again.' }, { status: 429 })
    }
  }

  const secret = getAuthSecret()
  const db = getDb()
  if (!secret || !db) {
    return NextResponse.json({ error: 'Service unavailable. Please try again later.' }, { status: 503 })
  }

  try {
    const { rows } = await db.query<{ id: string; email: string; password_hash: string }>(
      `SELECT id, email, password_hash FROM client_users
       WHERE lower(email) = $1 AND role = 'client' AND is_active = true`,
      [email]
    )
    const user = rows[0]
    if (user) {
      const { token } = makeSetPasswordToken({
        userId: user.id,
        passwordHash: user.password_hash,
        secret,
        now: new Date(),
        ttlSeconds: LINK_TTL_SECONDS,
      })
      const url = `${siteOrigin()}/clients/set-password?token=${encodeURIComponent(token)}`
      await sendEmail({
        to: user.email,
        subject: 'Reset your Decoded Ops portal password',
        text: `Use this link to choose a new password. It works once and expires in 1 hour.\n\n${url}\n\nIf you did not ask for this, you can ignore this email.`,
        html: `<p>Use this link to choose a new password. It works once and expires in 1 hour.</p><p><a href="${url}">Choose a new password</a></p><p>If you did not ask for this, you can ignore this email.</p>`,
      })
    }
  } catch (error) {
    // Same answer on failure, so errors cannot be used to tell accounts apart. No token in the log.
    console.error('[forgot-password] failed:', (error as Error)?.message)
  }
  return same()
}
