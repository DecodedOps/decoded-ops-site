import { describe, it, expect, vi, beforeEach } from 'vitest'
import { makeSetPasswordToken } from '@/lib/portal-invite'

let current = { id: 'u-1', email: 'someone@example.com', client_id: 'acme-test', role: 'client', is_active: true, password_hash: 'old-hash' }
const query = vi.fn(async (sql: string, params: unknown[]) => {
  if (sql.includes('SELECT')) return { rows: [{ ...current }] }
  if (sql.includes('UPDATE')) {
    if (params[2] !== current.password_hash) return { rows: [] }
    current = { ...current, password_hash: params[0] as string }
    return { rows: [{ id: current.id }] }
  }
  return { rows: [] }
})
vi.mock('@/lib/supabase', () => ({ getDb: () => ({ query }) }))
vi.mock('@/lib/rate-limit', () => ({ setPasswordRatelimit: () => null }))

import { POST } from '@/app/api/clients/set-password/route'
import { NextRequest } from 'next/server'

const req = (body: unknown) =>
  new NextRequest('https://site.example.com/api/clients/set-password', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  })

beforeEach(() => {
  process.env.AUTH_SECRET = 'secret'
  current = { id: 'u-1', email: 'someone@example.com', client_id: 'acme-test', role: 'client', is_active: true, password_hash: 'old-hash' }
  query.mockClear()
})

describe('/api/clients/set-password', () => {
  it('changes the hash once; the same token then fails', async () => {
    const { token } = makeSetPasswordToken({ userId: 'u-1', passwordHash: 'old-hash', secret: 'secret', now: new Date() })
    const first = await POST(req({ token, password: 'a long enough password' }))
    expect(first.status).toBe(200)
    expect(current.password_hash).not.toBe('old-hash')
    const changed = current.password_hash
    const second = await POST(req({ token, password: 'another long password' }))
    expect(second.status).toBe(400)
    expect(current.password_hash).toBe(changed)
  })

  it('refuses a short password without changing anything', async () => {
    const { token } = makeSetPasswordToken({ userId: 'u-1', passwordHash: 'old-hash', secret: 'secret', now: new Date() })
    expect((await POST(req({ token, password: 'short' }))).status).toBe(422)
    expect(current.password_hash).toBe('old-hash')
  })

  it('gives one generic 400 for bad, expired and inactive', async () => {
    const old = new Date(Date.now() - 20 * 86400_000)
    const { token: expired } = makeSetPasswordToken({ userId: 'u-1', passwordHash: 'old-hash', secret: 'secret', now: old })
    const a = await POST(req({ token: expired, password: 'a long enough password' }))
    const b = await POST(req({ token: 'garbage', password: 'a long enough password' }))
    current.is_active = false
    const { token } = makeSetPasswordToken({ userId: 'u-1', passwordHash: 'old-hash', secret: 'secret', now: new Date() })
    const c = await POST(req({ token, password: 'a long enough password' }))
    const bodies = await Promise.all([a, b, c].map((r) => r.json()))
    expect([a.status, b.status, c.status]).toEqual([400, 400, 400])
    expect(new Set(bodies.map((x) => x.error)).size).toBe(1)
  })

  it('never sets an admin password from a link, and a bad user id is just a bad link', async () => {
    current.role = 'admin'
    const { token } = makeSetPasswordToken({ userId: 'u-1', passwordHash: 'old-hash', secret: 'secret', now: new Date() })
    expect((await POST(req({ token, password: 'a long enough password' }))).status).toBe(400)
    expect(current.password_hash).toBe('old-hash')
    current.role = 'client'
    query.mockRejectedValueOnce(new Error('invalid input syntax for type uuid'))
    expect((await POST(req({ token, password: 'a long enough password' }))).status).toBe(400)
    expect(current.password_hash).toBe('old-hash')
  })
})
