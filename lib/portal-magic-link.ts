import { createHash, randomBytes } from 'crypto'

export const MAGIC_LINK_TTL_MINUTES = 15

/** The slice of pg's Pool these helpers need, so tests can pass a fake. */
export interface MagicLinkDb {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>
}

export interface MagicLinkUser {
  id: string
  email: string
  name: string
  client_id: string
  role: string
}

export function hashMagicToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function readMagicToken(token: unknown): string | null {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null
  return token
}

/** Stores only the hash. The returned token is for the email and must never be logged. */
export async function createMagicLink(db: MagicLinkDb, email: string, now: Date): Promise<string> {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(now.getTime() + MAGIC_LINK_TTL_MINUTES * 60_000)
  await db.query(
    `INSERT INTO portal_login_links (token_hash, email, expires_at) VALUES ($1, $2, $3)`,
    [hashMagicToken(token), email.toLowerCase(), expiresAt.toISOString()]
  )
  return token
}

/** Read-only check for the landing page. Does not use the link up. */
export async function magicLinkIsLive(db: MagicLinkDb, token: unknown, now: Date): Promise<boolean> {
  const t = readMagicToken(token)
  if (!t) return false
  const { rows } = await db.query(
    `SELECT 1 FROM portal_login_links WHERE token_hash = $1 AND used_at IS NULL AND expires_at > $2`,
    [hashMagicToken(t), now.toISOString()]
  )
  return rows.length > 0
}

/**
 * Uses the link up (one atomic UPDATE, so two clicks cannot both win) and returns the portal
 * user it was sent to, or null. The user is looked up by the address stored with the link, so
 * the link only ever signs in that address, with that user's own client_id (group scope).
 */
export async function consumeMagicLink(db: MagicLinkDb, token: unknown, now: Date): Promise<MagicLinkUser | null> {
  const t = readMagicToken(token)
  if (!t) return null
  const used = await db.query<{ email: string }>(
    `UPDATE portal_login_links SET used_at = $2
     WHERE token_hash = $1 AND used_at IS NULL AND expires_at > $2
     RETURNING email`,
    [hashMagicToken(t), now.toISOString()]
  )
  const email = used.rows[0]?.email
  if (!email) return null
  const { rows } = await db.query<MagicLinkUser>(
    `SELECT id, email, name, client_id, role FROM client_users
     WHERE lower(email) = $1 AND role = 'client' AND is_active = true`,
    [email.toLowerCase()]
  )
  return rows[0] ?? null
}
