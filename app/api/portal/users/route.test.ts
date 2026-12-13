import { describe, it, expect, vi, beforeEach } from 'vitest'

const query = vi.fn()
vi.mock('@/lib/supabase', () => ({ getDb: () => ({ query }) }))
vi.mock('@/lib/rate-limit', () => ({ portalUsersRatelimit: () => null }))

import { GET, POST } from '@/app/api/portal/users/route'
import { NextRequest } from 'next/server'

const KEY = 'hub-key-test'
function post(body: unknown, key: string | null = KEY) {
  return new NextRequest('https://site.example.com/api/portal/users', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(key ? { 'x-hub-key': key } : {}) },
    body: JSON.stringify(body),
  })
}
const good = { email: 'Someone@Example.com', name: 'Some One', clientId: 'acme-test' }
const row = (o = {}) => ({ id: 'u-1', client_id: 'acme-test', role: 'client', is_active: true, last_login: null, password_hash: 'h', ...o })

beforeEach(() => {
  query.mockReset()
  process.env.HUB_PUBLIC_API_KEY = KEY
  process.env.AUTH_SECRET = 'secret'
  delete process.env.NEXTAUTH_URL
  delete process.env.AUTH_URL
})

describe('/api/portal/users', () => {
  it('401 without or with a wrong key, 503 when env unset', async () => {
    expect((await POST(post(good, null))).status).toBe(401)
    expect((await POST(post(good, 'wrong'))).status).toBe(401)
    delete process.env.HUB_PUBLIC_API_KEY
    expect((await POST(post(good))).status).toBe(503)
    process.env.HUB_PUBLIC_API_KEY = KEY
    delete process.env.AUTH_SECRET
    expect((await POST(post(good))).status).toBe(503)
  })

  it('400 on bad input', async () => {
    expect((await POST(post({ ...good, clientId: 'admin' }))).status).toBe(400)
  })

  it('creates a client-role user and returns a link, never a hash', async () => {
    query.mockResolvedValueOnce({ rows: [] }) // select
    query.mockResolvedValueOnce({ rows: [row()] }) // insert
    query.mockResolvedValue({ rows: [] }) // audit
    const res = await POST(post(good))
    expect(res.status).toBe(201)
    const json = await res.json()
    expect(json.status).toBe('created')
    expect(json.setPasswordUrl).toContain('https://site.example.com/clients/set-password?token=v1.u-1.')
    expect(JSON.stringify(json)).not.toContain('password_hash')
    const insert = query.mock.calls[1]
    expect(insert[0]).toContain("'client'")
    expect(insert[1][0]).toBe('someone@example.com')
    expect(insert[1][3]).not.toBe('')
    const events = query.mock.calls.slice(2).map((c) => c[1][0])
    expect(events).toEqual(['portal_user_created', 'set_password_link_issued'])
  })

  it('exists, never signed in: link included, row untouched', async () => {
    query.mockResolvedValueOnce({ rows: [row()] }).mockResolvedValue({ rows: [] })
    const json = await (await POST(post(good))).json()
    expect(json.status).toBe('exists')
    expect(json.setPasswordUrl).toBeTruthy()
    expect(query.mock.calls.some((c) => /UPDATE|INSERT INTO client_users/.test(c[0]))).toBe(false)
  })

  it('exists, signed in: no link', async () => {
    query.mockResolvedValueOnce({ rows: [row({ last_login: '2026-12-01' })] })
    const res = await POST(post(good))
    const json = await res.json()
    expect(res.status).toBe(200)
    expect(json.hasSignedIn).toBe(true)
    expect(json.setPasswordUrl).toBeUndefined()
  })

  it('exists but is not a client login: no link, ever', async () => {
    query.mockResolvedValueOnce({ rows: [row({ role: 'admin' })] })
    const json = await (await POST(post(good))).json()
    expect(json.status).toBe('exists')
    expect(json.setPasswordUrl).toBeUndefined()
  })

  it('409 for another client, no writes', async () => {
    query.mockResolvedValueOnce({ rows: [row({ client_id: 'other-co' })] })
    const res = await POST(post(good))
    expect(res.status).toBe(409)
    expect(query).toHaveBeenCalledTimes(1)
  })

  it('insert race is treated as exists', async () => {
    query.mockResolvedValueOnce({ rows: [] }).mockResolvedValueOnce({ rows: [] }) // select, insert conflict
    query.mockResolvedValueOnce({ rows: [row()] }).mockResolvedValue({ rows: [] })
    const res = await POST(post(good))
    expect((await res.json()).status).toBe('exists')
  })

  it('GET reports existence', async () => {
    const req = (q: string) => new NextRequest(`https://site.example.com/api/portal/users?email=${q}`, { headers: { 'x-hub-key': KEY } })
    expect((await GET(req('nope'))).status).toBe(400)
    query.mockResolvedValueOnce({ rows: [] })
    expect(await (await GET(req('a@example.com'))).json()).toEqual({ exists: false })
    query.mockResolvedValueOnce({ rows: [row({ last_login: 'x' })] })
    expect(await (await GET(req('a@example.com'))).json()).toEqual({ exists: true, clientId: 'acme-test', isActive: true, hasSignedIn: true })
  })
})
