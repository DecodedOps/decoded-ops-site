import { describe, it, expect, vi, beforeEach } from 'vitest'

let rows: Record<string, unknown>[] = []
const inserts: unknown[][] = []
const query = vi.fn(async (sql: string, params?: unknown[]) => {
  if (sql.includes('INSERT INTO portal_login_links')) {
    inserts.push(params ?? [])
    return { rows: [] }
  }
  return { rows }
})
const sendEmail = vi.fn(async (a: { to: string; text?: string; from?: string; replyTo?: string }) => ({ success: true, to: a.to }))
let limiter: { limit: (k: string) => Promise<{ success: boolean }> } | null = null
vi.mock('@/lib/supabase', () => ({ getDb: () => ({ query }) }))
vi.mock('@/lib/email', () => ({ sendEmail: (a: { to: string }) => sendEmail(a) }))
vi.mock('@/lib/rate-limit', () => ({ magicLinkRatelimit: () => limiter }))

import { POST } from '@/app/api/clients/magic-link/request/route'
import { NextRequest } from 'next/server'

const req = (body: unknown) =>
  new NextRequest('https://site.example.com/api/clients/magic-link/request', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  })

beforeEach(() => {
  process.env.NEXTAUTH_URL = 'https://decodedops.co.uk'
  rows = []
  inserts.length = 0
  limiter = null
  query.mockClear()
  sendEmail.mockClear()
})

describe('/api/clients/magic-link/request', () => {
  it('unknown address gets exactly the same response as a known one and sends nothing', async () => {
    const unknown = await POST(req({ email: 'nobody@example.com' }))
    expect(sendEmail).not.toHaveBeenCalled()
    rows = [{ email: 'a@example.com' }]
    const known = await POST(req({ email: 'a@example.com' }))
    expect(unknown.status).toBe(known.status)
    expect(await unknown.json()).toEqual(await known.json())
  })

  it('emails a link from support, to the account address, storing only a hash', async () => {
    rows = [{ email: 'a@example.com' }]
    await POST(req({ email: ' A@Example.com ' }))
    expect(sendEmail).toHaveBeenCalledTimes(1)
    const sent = sendEmail.mock.calls[0][0]
    expect(sent.to).toBe('a@example.com')
    expect(sent.from).toContain('support@decodedops.co.uk')
    expect(sent.replyTo).toBe('support@decodedops.co.uk')
    const url = new URL(sent.text!.match(/https:\/\/\S+/)![0])
    expect(url.origin + url.pathname).toBe('https://decodedops.co.uk/clients/sign-in-link')
    const token = url.searchParams.get('token')!
    expect(inserts[0][0]).not.toBe(token)
    expect(inserts[0][1]).toBe('a@example.com')
  })

  it('does not log the token or url', async () => {
    rows = [{ email: 'a@example.com' }]
    const spy = vi.spyOn(console, 'log')
    const err = vi.spyOn(console, 'error')
    await POST(req({ email: 'a@example.com' }))
    expect(spy).not.toHaveBeenCalled()
    expect(err).not.toHaveBeenCalled()
  })

  it('only looks up active client-role users', async () => {
    await POST(req({ email: 'admin@example.com' }))
    const sql = (query.mock.calls[0] as unknown as [string])[0]
    expect(sql).toContain("role = 'client'")
    expect(sql).toContain('is_active = true')
  })

  it('returns 429 and does nothing when rate limited per address or per IP', async () => {
    rows = [{ email: 'a@example.com' }]
    for (const prefix of ['email:', 'ip:']) {
      limiter = { limit: async (k) => ({ success: !k.startsWith(prefix) }) }
      const res = await POST(req({ email: 'a@example.com' }))
      expect(res.status).toBe(429)
    }
    expect(query).not.toHaveBeenCalled()
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('rejects a bad body', async () => {
    expect((await POST(req({}))).status).toBe(400)
    expect((await POST(req({ email: 'x' }))).status).toBe(400)
  })
})
