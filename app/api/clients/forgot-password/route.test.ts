import { describe, it, expect, vi, beforeEach } from 'vitest'
import { verifySetPasswordToken } from '@/lib/portal-invite'

let rows: Record<string, unknown>[] = []
const query = vi.fn(async () => ({ rows }))
const sendEmail = vi.fn(async (a: { to: string; text?: string }) => ({ success: true, to: a.to }))
let limiter: { limit: (k: string) => Promise<{ success: boolean }> } | null = null
vi.mock('@/lib/supabase', () => ({ getDb: () => ({ query }) }))
vi.mock('@/lib/email', () => ({ sendEmail: (a: { to: string; text?: string }) => sendEmail(a) }))
vi.mock('@/lib/rate-limit', () => ({ forgotPasswordRatelimit: () => limiter }))

import { POST } from '@/app/api/clients/forgot-password/route'
import { NextRequest } from 'next/server'

const req = (body: unknown) =>
  new NextRequest('https://site.example.com/api/clients/forgot-password', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  })

beforeEach(() => {
  process.env.AUTH_SECRET = 'secret'
  process.env.NEXTAUTH_URL = 'https://decodedops.co.uk'
  rows = []
  limiter = null
  query.mockClear()
  sendEmail.mockClear()
})

describe('/api/clients/forgot-password', () => {
  it('unknown email gets the same answer as a known one and sends nothing', async () => {
    const unknown = await POST(req({ email: 'nobody@example.com' }))
    expect(sendEmail).not.toHaveBeenCalled()
    rows = [{ id: 'u-1', email: 'a@example.com', password_hash: 'h' }]
    const known = await POST(req({ email: 'a@example.com' }))
    expect(unknown.status).toBe(200)
    expect(known.status).toBe(200)
    expect(await unknown.json()).toEqual(await known.json())
  })

  it('sends one email with a valid, short-lived link to an active client', async () => {
    rows = [{ id: 'u-1', email: 'a@example.com', password_hash: 'h' }]
    await POST(req({ email: ' A@Example.com ' }))
    expect(sendEmail).toHaveBeenCalledTimes(1)
    const sent = sendEmail.mock.calls[0][0]
    expect(sent.to).toBe('a@example.com')
    const url = new URL(sent.text!.match(/https:\/\/\S+/)![0])
    expect(url.origin + url.pathname).toBe('https://decodedops.co.uk/clients/set-password')
    const token = url.searchParams.get('token')!
    const now = new Date()
    expect(verifySetPasswordToken({ token, passwordHash: 'h', secret: 'secret', now })).toBe('ok')
    expect(verifySetPasswordToken({ token, passwordHash: 'h', secret: 'secret', now: new Date(now.getTime() + 2 * 3600_000) })).toBe('expired')
    expect(verifySetPasswordToken({ token, passwordHash: 'changed', secret: 'secret', now })).toBe('invalid')
  })

  it('only looks up active client-role users, so admin and inactive get nothing', async () => {
    await POST(req({ email: 'admin@example.com' }))
    const sql = (query.mock.calls[0] as unknown as [string])[0]
    expect(sql).toContain("role = 'client'")
    expect(sql).toContain('is_active = true')
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('returns 429 and does nothing when rate limited', async () => {
    limiter = { limit: async (k) => ({ success: !k.startsWith('email:') }) }
    rows = [{ id: 'u-1', email: 'a@example.com', password_hash: 'h' }]
    const res = await POST(req({ email: 'a@example.com' }))
    expect(res.status).toBe(429)
    expect(query).not.toHaveBeenCalled()
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('rejects a bad body', async () => {
    expect((await POST(req({}))).status).toBe(400)
    expect((await POST(req({ email: 'not-an-email' }))).status).toBe(400)
    expect((await POST(req({ email: 42 }))).status).toBe(400)
    expect(sendEmail).not.toHaveBeenCalled()
  })
})
