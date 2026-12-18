import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/supabase'
import { magicLinkRatelimit } from '@/lib/rate-limit'
import { createMagicLink, MAGIC_LINK_TTL_MINUTES } from '@/lib/portal-magic-link'
import { sendEmail } from '@/lib/email'

const SAME_ANSWER = 'If that email has a portal account, we have sent a sign-in link.'
const FROM = 'Decoded Ops Support <support@decodedops.co.uk>'
const REPLY_TO = 'support@decodedops.co.uk'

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

  const limiter = magicLinkRatelimit()
  if (limiter) {
    const [byIp, byEmail] = await Promise.all([limiter.limit(`ip:${ip}`), limiter.limit(`email:${email}`)])
    if (!byIp.success || !byEmail.success) {
      return NextResponse.json({ error: 'Too many attempts. Please wait 15 minutes and try again.' }, { status: 429 })
    }
  }

  const db = getDb()
  if (!db) {
    return NextResponse.json({ error: 'Service unavailable. Please try again later.' }, { status: 503 })
  }

  try {
    const { rows } = await db.query<{ email: string }>(
      `SELECT email FROM client_users WHERE lower(email) = $1 AND role = 'client' AND is_active = true`,
      [email]
    )
    const user = rows[0]
    if (user) {
      const token = await createMagicLink(db, user.email, new Date())
      const url = `${siteOrigin()}/clients/sign-in-link?token=${encodeURIComponent(token)}`
      await sendEmail({
        from: FROM,
        replyTo: REPLY_TO,
        to: user.email,
        subject: 'Your Decoded Ops portal sign-in link',
        text: `Use this link to sign in to the Decoded Ops client portal. It works once and expires in ${MAGIC_LINK_TTL_MINUTES} minutes.\n\n${url}\n\nIf you did not ask for this, you can ignore this email. Reply to this email if you need help.`,
        html: `<p>Use this link to sign in to the Decoded Ops client portal. It works once and expires in ${MAGIC_LINK_TTL_MINUTES} minutes.</p><p><a href="${url}">Open the sign-in page</a></p><p>If you did not ask for this, you can ignore this email. Reply to this email if you need help.</p>`,
      })
    }
  } catch (error) {
    // Same answer on failure, so errors cannot be used to tell accounts apart. No token or URL in the log.
    console.error('[magic-link request] failed:', (error as Error)?.message)
  }
  return same()
}
