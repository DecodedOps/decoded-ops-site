import { createHmac, timingSafeEqual } from 'crypto'

const DAY_SECONDS = 24 * 60 * 60

export function getAuthSecret(): string | null {
  return process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || null
}

function sign(secret: string, userId: string, exp: number, passwordHash: string): string {
  return createHmac('sha256', secret)
    .update(`set-password|${userId}|${exp}|${passwordHash}`)
    .digest('base64url')
}

export function makeSetPasswordToken(args: {
  userId: string
  passwordHash: string
  secret: string
  now: Date
  ttlDays?: number
  /** Overrides ttlDays when set. */
  ttlSeconds?: number
}): { token: string; expiresAt: Date } {
  const exp = Math.floor(args.now.getTime() / 1000) + (args.ttlSeconds ?? (args.ttlDays ?? 14) * DAY_SECONDS)
  const sig = sign(args.secret, args.userId, exp, args.passwordHash)
  return { token: `v1.${args.userId}.${exp}.${sig}`, expiresAt: new Date(exp * 1000) }
}

/** Shape check only. Does not prove the token is genuine. */
export function readSetPasswordToken(token: unknown): { userId: string; exp: number } | null {
  if (typeof token !== 'string' || token.length > 400) return null
  const parts = token.split('.')
  if (parts.length !== 4 || parts[0] !== 'v1') return null
  const [, userId, expText, sig] = parts
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(userId)) return null
  if (!/^\d{1,12}$/.test(expText)) return null
  if (!/^[A-Za-z0-9_-]{20,100}$/.test(sig)) return null
  return { userId, exp: Number(expText) }
}

export function verifySetPasswordToken(args: {
  token: string
  passwordHash: string
  secret: string
  now: Date
}): 'ok' | 'expired' | 'invalid' {
  const read = readSetPasswordToken(args.token)
  if (!read) return 'invalid'
  const sig = args.token.split('.')[3]
  const expected = Buffer.from(sign(args.secret, read.userId, read.exp, args.passwordHash))
  const given = Buffer.from(sig)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return 'invalid'
  if (read.exp <= Math.floor(args.now.getTime() / 1000)) return 'expired'
  return 'ok'
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a)
  const bb = Buffer.from(b)
  return ab.length === bb.length && timingSafeEqual(ab, bb)
}

export function checkNewPassword(pw: unknown): { ok: true } | { ok: false; reason: string } {
  if (typeof pw !== 'string') return { ok: false, reason: 'Enter a password.' }
  if (pw.trim().length === 0) return { ok: false, reason: 'The password cannot be only spaces.' }
  if (pw.length < 12) return { ok: false, reason: 'The password must be at least 12 characters.' }
  if (pw.length > 200) return { ok: false, reason: 'The password must be 200 characters or fewer.' }
  return { ok: true }
}

export function checkPortalUserInput(input: { email?: unknown; name?: unknown; clientId?: unknown }):
  | { ok: true; email: string; name: string; clientId: string }
  | { ok: false; reason: string } {
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, reason: 'A valid email is required.' }
  }
  const name = typeof input.name === 'string' ? input.name.trim() : ''
  if (name.length < 1 || name.length > 120) {
    return { ok: false, reason: 'A name of 1 to 120 characters is required.' }
  }
  const clientId = typeof input.clientId === 'string' ? input.clientId : ''
  if (!/^[a-z0-9-]{1,80}$/.test(clientId) || clientId === 'admin' || clientId === 'client') {
    return { ok: false, reason: 'A valid clientId is required.' }
  }
  return { ok: true, email, name, clientId }
}

/** Shape and expiry only, for the page. The real check is verifySetPasswordToken. */
export function setPasswordLinkLooksLive(token: unknown): boolean {
  const read = readSetPasswordToken(token)
  return !!read && read.exp > Math.floor(Date.now() / 1000)
}
