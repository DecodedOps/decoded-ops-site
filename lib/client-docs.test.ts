import { describe, it, expect, vi, afterEach } from 'vitest'
import { loadHubDocs } from '@/lib/client-docs'

const doc = (id: string, created_at: string) => ({ id, doc_type: 'report', doc_number: id, title: id, description: null, html_content: null, created_at, updated_at: created_at })
const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body })

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs() })

describe('loadHubDocs', () => {
  it('returns docs newest first with failed false', async () => {
    vi.stubEnv('HUB_API_URL', 'http://hub.test')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(ok([doc('A', '2026-01-01'), doc('B', '2026-02-01')])))
    const r = await loadHubDocs('hanicks')
    expect(r.failed).toBe(false)
    expect(r.docs.map(d => d.id)).toEqual(['B', 'A'])
  })
  it('keeps the docs that loaded when one of several calls is 429', async () => {
    vi.stubEnv('HUB_API_URL', 'http://hub.test')
    let n = 0
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async () =>
      n++ === 2 ? { ok: false, status: 429, json: async () => ({}) } : ok([doc(`D${n}`, '2026-01-01')])))
    const r = await loadHubDocs('admin')
    expect(r.failed).toBe(true)
    expect(r.docs).toHaveLength(7)
  })
  it('is failed when the call throws', async () => {
    vi.stubEnv('HUB_API_URL', 'http://hub.test')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')))
    expect(await loadHubDocs('hanicks')).toEqual({ docs: [], failed: true })
  })
  it('is not failed for a genuinely empty list', async () => {
    vi.stubEnv('HUB_API_URL', 'http://hub.test')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(ok([])))
    expect(await loadHubDocs('hanicks')).toEqual({ docs: [], failed: false })
  })
  it('is failed without HUB_API_URL', async () => {
    vi.stubEnv('HUB_API_URL', '')
    expect(await loadHubDocs('hanicks')).toEqual({ docs: [], failed: true })
  })
})
