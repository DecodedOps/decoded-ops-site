import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { getDb } from '@/lib/supabase'
import { setPasswordRatelimit } from '@/lib/rate-limit'
import {
  checkNewPassword,
  getAuthSecret,
  readSetPasswordToken,
  verifySetPasswordToken,
} from '@/lib/portal-invite'

const BAD_LINK = 'This link has expired or has already been used. Email support@decodedops.co.uk and we will send a new one.'

function badLink() {
  return NextResponse.json({ error: BAD_LINK }, { status: 400 })
}

export async function POST(req: NextRequest) {
  const secret = getAuthSecret()
  const db = getDb()
  if (!secret || !db) {
    return NextResponse.json({ error: 'Service unavailable. Please try again later.' }, { status: 503 })
  }

  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-real-ip') ||
    'unknown'

  const limiter = setPasswordRatelimit()
  if (limiter) {
    const { success } = await limiter.limit(ip)
    if (!success) {
      return NextResponse.json({ error: 'Too many attempts. Please wait 15 minutes and try again.' }, { status: 429 })
    }
  }

  let body: { token?: unknown; password?: unknown }
  try {
    body = await req.json()
  } catch {
    return badLink()
  }

  const read = readSetPasswordToken(body?.token)
  if (!read) return badLink()

  // Only a client login can use a link: an admin password is never set this way.
  let user: { id: string; email: string; client_id: string; role: string; is_active: boolean; password_hash: string } | undefined
  try {
    const { rows } = await db.query<NonNullable<typeof user>>(
      `SELECT id, email, client_id, role, is_active, password_hash FROM client_users WHERE id = $1`,
      [read.userId]
    )
    user = rows[0]
  } catch {
    // A user id that is not a valid id for the table is just a bad link.
    return badLink()
  }
  if (!user || !user.is_active || user.role !== 'client') return badLink()

  const verdict = verifySetPasswordToken({
    token: body.token as string,
    passwordHash: user.password_hash,
    secret,
    now: new Date(),
  })
  if (verdict !== 'ok') return badLink()

  const pw = checkNewPassword(body.password)
  if (!pw.ok) return NextResponse.json({ error: pw.reason }, { status: 422 })

  const newHash = await bcrypt.hash(body.password as string, 10)
  const updated = await db.query(
    `UPDATE client_users
     SET password_hash = $1, failed_attempts = 0, locked_until = NULL, updated_at = now()
     WHERE id = $2 AND password_hash = $3
     RETURNING id`,
    [newHash, user.id, user.password_hash]
  )
  if (!updated.rows || updated.rows.length === 0) return badLink()

  try {
    await db.query(
      `INSERT INTO auth_audit_log (event_type, email, client_id, ip_address, details) VALUES ($1, $2, $3, $4, $5)`,
      ['password_set', user.email, user.client_id, ip, '{}']
    )
  } catch (error) {
    console.error('[set-password audit] failed to log event:', (error as Error)?.message)
  }

  return NextResponse.json({ ok: true })
}
