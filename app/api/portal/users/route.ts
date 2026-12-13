import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { randomBytes } from 'crypto'
import { getDb } from '@/lib/supabase'
import { portalUsersRatelimit } from '@/lib/rate-limit'
import {
  checkPortalUserInput,
  getAuthSecret,
  makeSetPasswordToken,
  safeEqual,
} from '@/lib/portal-invite'

// Server to server: the hub is the caller. Not under /clients, so the session
// middleware does not apply; the shared x-hub-key is the gate.

type Db = NonNullable<ReturnType<typeof getDb>>

type UserRow = {
  id: string
  client_id: string
  role: string
  is_active: boolean
  last_login: string | null
  password_hash: string
}

function getIp(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-real-ip') ||
    'unknown'
  )
}

async function gate(req: NextRequest): Promise<NextResponse | null> {
  const key = process.env.HUB_PUBLIC_API_KEY
  if (!key || !getAuthSecret()) {
    return NextResponse.json({ error: 'Not configured.' }, { status: 503 })
  }
  const given = req.headers.get('x-hub-key')
  if (!given || !safeEqual(given, key)) {
    return new NextResponse(null, { status: 401 })
  }
  const limiter = portalUsersRatelimit()
  if (limiter) {
    const { success } = await limiter.limit(getIp(req))
    if (!success) return NextResponse.json({ error: 'Too many requests.' }, { status: 429 })
  }
  return null
}

function siteOrigin(req: NextRequest): string {
  const configured = process.env.NEXTAUTH_URL || process.env.AUTH_URL
  if (configured) {
    try {
      return new URL(configured).origin
    } catch {
      /* fall through to the request origin */
    }
  }
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host')
  if (host) {
    const proto = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() || 'https'
    return `${proto}://${host}`
  }
  return req.nextUrl.origin
}

async function audit(
  db: Db,
  eventType: string,
  email: string,
  clientId: string,
  ip: string,
  details: Record<string, unknown>
) {
  try {
    await db.query(
      `INSERT INTO auth_audit_log (event_type, email, client_id, ip_address, details) VALUES ($1, $2, $3, $4, $5)`,
      [eventType, email, clientId, ip, JSON.stringify(details)]
    )
  } catch (error) {
    console.error('[portal users audit] failed to log event:', (error as Error)?.message)
  }
}

function link(req: NextRequest, user: UserRow) {
  const { token, expiresAt } = makeSetPasswordToken({
    userId: user.id,
    passwordHash: user.password_hash,
    secret: getAuthSecret() as string,
    now: new Date(),
  })
  return {
    setPasswordUrl: `${siteOrigin(req)}/clients/set-password?token=${encodeURIComponent(token)}`,
    expiresAt: expiresAt.toISOString(),
  }
}

const SELECT_USER = `SELECT id, client_id, role, is_active, last_login, password_hash FROM client_users WHERE email = $1`

export async function GET(req: NextRequest) {
  const blocked = await gate(req)
  if (blocked) return blocked
  const checked = checkPortalUserInput({
    email: req.nextUrl.searchParams.get('email'),
    name: 'x',
    clientId: 'x',
  })
  if (!checked.ok) {
    return NextResponse.json({ error: 'A valid email is required.' }, { status: 400 })
  }
  const email = checked.email
  const db = getDb()
  if (!db) return NextResponse.json({ error: 'Not configured.' }, { status: 503 })
  const { rows } = await db.query<UserRow>(SELECT_USER, [email])
  const user = rows[0]
  if (!user) return NextResponse.json({ exists: false })
  return NextResponse.json({
    exists: true,
    clientId: user.client_id,
    isActive: user.is_active,
    hasSignedIn: user.last_login !== null,
  })
}

export async function POST(req: NextRequest) {
  const blocked = await gate(req)
  if (blocked) return blocked

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 })
  }
  const input = checkPortalUserInput(body ?? {})
  if (!input.ok) return NextResponse.json({ error: input.reason }, { status: 400 })
  const { email, name, clientId } = input

  const db = getDb()
  if (!db) return NextResponse.json({ error: 'Not configured.' }, { status: 503 })
  const ip = getIp(req)

  const existing = async (user: UserRow): Promise<NextResponse> => {
    if (user.client_id !== clientId) {
      return NextResponse.json(
        { status: 'conflict', error: 'That email already has a login for another client.' },
        { status: 409 }
      )
    }
    const hasSignedIn = user.last_login !== null
    // A link is only ever issued for an active client login that has never signed in.
    if (hasSignedIn || !user.is_active || user.role !== 'client') {
      return NextResponse.json({ status: 'exists', clientId, hasSignedIn })
    }
    await audit(db, 'set_password_link_issued', email, clientId, ip, {})
    return NextResponse.json({ status: 'exists', clientId, hasSignedIn, ...link(req, user) })
  }

  const found = await db.query<UserRow>(SELECT_USER, [email])
  if (found.rows[0]) return existing(found.rows[0])

  // The password is random and thrown away: the person sets their own from the link.
  const throwaway = await bcrypt.hash(randomBytes(48).toString('base64'), 10)
  const inserted = await db.query<UserRow>(
    `INSERT INTO client_users (email, name, client_id, role, is_active, password_hash)
     VALUES ($1, $2, $3, 'client', true, $4)
     ON CONFLICT (email) DO NOTHING
     RETURNING id, client_id, role, is_active, last_login, password_hash`,
    [email, name, clientId, throwaway]
  )
  const user = inserted.rows[0]
  if (!user) {
    // Lost an insert race: someone else created it first.
    const again = await db.query<UserRow>(SELECT_USER, [email])
    if (!again.rows[0]) return NextResponse.json({ error: 'Could not read the login.' }, { status: 500 })
    return existing(again.rows[0])
  }

  await audit(db, 'portal_user_created', email, clientId, ip, {})
  await audit(db, 'set_password_link_issued', email, clientId, ip, {})
  return NextResponse.json(
    { status: 'created', clientId, hasSignedIn: false, ...link(req, user) },
    { status: 201 }
  )
}
