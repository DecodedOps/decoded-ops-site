import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'

/**
 * Read-only "view the portal as a client" preview (card decoded-ops-hub#457).
 *
 * The hub mints a short-lived signed link for Craig's account; this site verifies it, keeps it in a
 * cookie for the 15 minutes it is valid, and renders the portal as that client with every write
 * switched off. Token: `<base64url JSON payload>.<hex HMAC-SHA256>`. The key is derived from the
 * shared hub key (HUB_PUBLIC_API_KEY, already on both apps) and never leaves the server.
 */
export const PREVIEW_COOKIE = 'do_portal_preview'

export interface PreviewPayload {
  /** portal client id (company slug) */
  c: string
  /** company display name */
  n: string
  /** a portal user's email at that client, so ticket pages scope as that user does; may be empty */
  e: string
  /** portal user's display name */
  u: string
  /** who minted it */
  by: string
  /** expiry, unix seconds */
  x: number
}

function key(): Buffer | null {
  const base = process.env.HUB_PUBLIC_API_KEY
  if (!base) return null
  return createHmac('sha256', base).update('portal-preview-v1').digest()
}

export function signPreviewToken(p: PreviewPayload): string {
  const k = key()
  if (!k) throw new Error('HUB_PUBLIC_API_KEY not set')
  const body = Buffer.from(JSON.stringify(p)).toString('base64url')
  return `${body}.${createHmac('sha256', k).update(body).digest('hex')}`
}

/** Returns the payload only if the token is well formed, correctly signed and not expired. */
export function verifyPreviewToken(token: string | null | undefined, now = Date.now()): PreviewPayload | null {
  if (!token) return null
  const k = key()
  if (!k) return null
  const dot = token.lastIndexOf('.')
  if (dot <= 0) return null
  const body = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = createHmac('sha256', k).update(body).digest('hex')
  if (sig.length !== expected.length) return null
  const a = Buffer.from(sig, 'hex')
  const b = Buffer.from(expected, 'hex')
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as PreviewPayload
    if (typeof p.c !== 'string' || !p.c || typeof p.x !== 'number') return null
    if (p.x * 1000 <= now) return null
    return p
  } catch {
    return null
  }
}

export async function getPreview(): Promise<PreviewPayload | null> {
  try {
    const jar = await cookies()
    return verifyPreviewToken(jar.get(PREVIEW_COOKIE)?.value)
  } catch {
    return null // no request scope (tests, build)
  }
}

export interface PortalUser {
  name?: string | null
  email?: string | null
  clientId?: string
}

/**
 * The signed-in portal user, or the previewed client when a valid preview is active (the preview
 * wins, so Craig sees exactly what the client sees even while signed in as admin).
 */
export async function getPortalSession(): Promise<{ user: PortalUser; preview: PreviewPayload | null } | null> {
  const preview = await getPreview()
  if (preview) return { user: { name: preview.u || preview.n, email: preview.e || null, clientId: preview.c }, preview }
  const session = await auth()
  if (!session?.user) return null
  return { user: session.user as PortalUser, preview: null }
}

/** For write routes: a 403 while a preview is active, otherwise null. */
export async function previewWriteBlock(): Promise<NextResponse | null> {
  if (await getPreview()) {
    return NextResponse.json({ error: 'Preview is read-only: nothing here reaches the client.' }, { status: 403 })
  }
  return null
}
