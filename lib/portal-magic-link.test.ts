import { describe, it, expect } from 'vitest'
import {
  consumeMagicLink, createMagicLink, hashMagicToken, magicLinkIsLive, MAGIC_LINK_TTL_MINUTES, type MagicLinkDb,
} from '@/lib/portal-magic-link'

type Link = { token_hash: string; email: string; expires_at: string; used_at: string | null }
type User = { id: string; email: string; name: string; client_id: string; role: string; is_active: boolean }

// A small in-memory stand-in for the two tables, matching the SQL the helpers issue.
function fakeDb(users: User[]) {
  const links: Link[] = []
  const db: MagicLinkDb = {
    async query(sql: string, p: unknown[] = []) {
      if (sql.includes('INSERT INTO portal_login_links')) {
        links.push({ token_hash: p[0] as string, email: p[1] as string, expires_at: p[2] as string, used_at: null })
        return { rows: [] }
      }
      if (sql.includes('UPDATE portal_login_links')) {
        const l = links.find((x) => x.token_hash === p[0] && x.used_at === null && x.expires_at > (p[1] as string))
        if (!l) return { rows: [] }
        l.used_at = p[1] as string
        return { rows: [{ email: l.email }] as never[] }
      }
      if (sql.includes('FROM portal_login_links')) {
        return { rows: links.filter((x) => x.token_hash === p[0] && x.used_at === null && x.expires_at > (p[1] as string)) as never[] }
      }
      if (sql.includes('FROM client_users')) {
        return { rows: users.filter((u) => u.email === p[0] && u.role === 'client' && u.is_active) as never[] }
      }
      throw new Error('unexpected sql')
    },
  }
  return { db, links }
}

const now = new Date('2026-12-18T10:00:00Z')
const group: User = { id: 'u1', email: 'a@example.com', name: 'A', client_id: 'group-acme', role: 'client', is_active: true }
const other: User = { id: 'u2', email: 'b@example.com', name: 'B', client_id: 'solo-b', role: 'client', is_active: true }

describe('portal magic link', () => {
  it('stores only a hash of the token', async () => {
    const { db, links } = fakeDb([group])
    const token = await createMagicLink(db, 'A@Example.com', now)
    expect(links[0].token_hash).toBe(hashMagicToken(token))
    expect(JSON.stringify(links)).not.toContain(token)
  })

  it('works once only', async () => {
    const { db } = fakeDb([group])
    const token = await createMagicLink(db, 'a@example.com', now)
    expect((await consumeMagicLink(db, token, now))?.id).toBe('u1')
    expect(await consumeMagicLink(db, token, now)).toBeNull()
  })

  it('opening the landing page check does not use the link up', async () => {
    const { db } = fakeDb([group])
    const token = await createMagicLink(db, 'a@example.com', now)
    expect(await magicLinkIsLive(db, token, now)).toBe(true)
    expect(await magicLinkIsLive(db, token, now)).toBe(true)
    expect(await consumeMagicLink(db, token, now)).not.toBeNull()
    expect(await magicLinkIsLive(db, token, now)).toBe(false)
  })

  it('expires after 15 minutes', async () => {
    const { db } = fakeDb([group])
    const token = await createMagicLink(db, 'a@example.com', now)
    const late = new Date(now.getTime() + (MAGIC_LINK_TTL_MINUTES * 60 + 1) * 1000)
    expect(await magicLinkIsLive(db, token, late)).toBe(false)
    expect(await consumeMagicLink(db, token, late)).toBeNull()
  })

  it('is bound to the address it was sent to', async () => {
    const { db } = fakeDb([group, other])
    const token = await createMagicLink(db, 'a@example.com', now)
    const user = await consumeMagicLink(db, token, now)
    expect(user?.email).toBe('a@example.com')
    expect(user?.id).not.toBe('u2')
  })

  it('keeps the group scope (client_id) of the user it was sent to', async () => {
    const { db } = fakeDb([group, other])
    const token = await createMagicLink(db, 'a@example.com', now)
    expect((await consumeMagicLink(db, token, now))?.client_id).toBe('group-acme')
  })

  it('rejects malformed and unknown tokens', async () => {
    const { db } = fakeDb([group])
    expect(await consumeMagicLink(db, 'nope', now)).toBeNull()
    expect(await consumeMagicLink(db, 'A'.repeat(43), now)).toBeNull()
    expect(await consumeMagicLink(db, undefined, now)).toBeNull()
  })

  it('does not sign in a deactivated account', async () => {
    const { db } = fakeDb([{ ...group, is_active: false }])
    const token = await createMagicLink(db, 'a@example.com', now)
    expect(await consumeMagicLink(db, token, now)).toBeNull()
  })
})
