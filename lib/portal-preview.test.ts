import { describe, it, expect, beforeEach, vi } from 'vitest'

const cookieValue = vi.hoisted(() => ({ v: undefined as string | undefined }))
vi.mock('@/auth', () => ({ auth: vi.fn() }))
vi.mock('next/headers', () => ({
  cookies: async () => ({ get: (n: string) => (n === 'do_portal_preview' && cookieValue.v ? { value: cookieValue.v } : undefined) }),
}))

import { signPreviewToken, verifyPreviewToken, previewWriteBlock, type PreviewPayload } from './portal-preview'

const base = (x: number): PreviewPayload => ({ c: 'hanicks', n: 'Hanicks Ltd', e: 'a@b.co', u: 'A', by: 'craig', x })

describe('portal preview token', () => {
  beforeEach(() => { process.env.HUB_PUBLIC_API_KEY = 'test-key' })

  it('accepts a fresh token', () => {
    const t = signPreviewToken(base(Math.floor(Date.now() / 1000) + 900))
    expect(verifyPreviewToken(t)?.c).toBe('hanicks')
  })
  it('rejects an expired token', () => {
    const t = signPreviewToken(base(Math.floor(Date.now() / 1000) - 1))
    expect(verifyPreviewToken(t)).toBeNull()
  })
  it('rejects a tampered payload', () => {
    const t = signPreviewToken(base(Math.floor(Date.now() / 1000) + 900))
    const [, sig] = t.split('.')
    const forged = Buffer.from(JSON.stringify({ ...base(Math.floor(Date.now() / 1000) + 900), c: 'other' })).toString('base64url')
    expect(verifyPreviewToken(`${forged}.${sig}`)).toBeNull()
  })
  it('rejects a token signed with another key, junk, and no key', () => {
    const t = signPreviewToken(base(Math.floor(Date.now() / 1000) + 900))
    process.env.HUB_PUBLIC_API_KEY = 'other'
    expect(verifyPreviewToken(t)).toBeNull()
    expect(verifyPreviewToken('junk')).toBeNull()
    expect(verifyPreviewToken(undefined)).toBeNull()
    delete process.env.HUB_PUBLIC_API_KEY
    expect(verifyPreviewToken(t)).toBeNull()
  })
})

describe('previewWriteBlock', () => {
  beforeEach(() => { process.env.HUB_PUBLIC_API_KEY = 'test-key'; cookieValue.v = undefined })

  it('returns null with no preview cookie', async () => {
    expect(await previewWriteBlock()).toBeNull()
  })
  it('returns 403 while a valid preview cookie is present', async () => {
    cookieValue.v = signPreviewToken(base(Math.floor(Date.now() / 1000) + 900))
    expect((await previewWriteBlock())?.status).toBe(403)
  })
})
