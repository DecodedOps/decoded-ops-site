import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const authMock = vi.fn()
const hubFetch = vi.fn()
vi.mock('@/auth', () => ({ auth: () => authMock() }))
vi.mock('@/lib/hub-fetch', () => ({ hubFetch: (...a: unknown[]) => hubFetch(...a) }))

import { POST as reply } from './[ref]/reply/route'
import { POST as close } from './[ref]/close/route'
import { POST as reopen } from './[ref]/reopen/route'
import { GET as file } from './[ref]/files/[id]/route'

const client = { user: { name: 'Sam Client', email: 'sam@acme.test', clientId: 'acme-test' } }
const ctx = (ref = 'SUP-0041') => ({ params: Promise.resolve({ ref }) })
const json = (body: unknown) =>
  new NextRequest('https://site.test/x', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
const hubOk = () => new Response(JSON.stringify({ ref: 'SUP-0041' }), { status: 200 })

beforeEach(() => {
  process.env.HUB_API_URL = 'https://hub.test'
  authMock.mockReset().mockResolvedValue(client)
  hubFetch.mockReset().mockImplementation(async () => hubOk())
})

describe('ticket action routes', () => {
  it('401 without a session, 403 for admin or no clientId, 404 for a bad ref', async () => {
    authMock.mockResolvedValueOnce(null)
    expect((await close(json({}), ctx())).status).toBe(401)
    authMock.mockResolvedValueOnce({ user: { email: 'a@b.test', clientId: 'admin' } })
    expect((await close(json({}), ctx())).status).toBe(403)
    authMock.mockResolvedValueOnce({ user: { email: 'a@b.test' } })
    expect((await reopen(json({}), ctx())).status).toBe(403)
    expect((await reopen(json({}), ctx('SUP-1/../x'))).status).toBe(404)
    expect(hubFetch).not.toHaveBeenCalled()
  })

  it('takes client and reporter from the session, not the body', async () => {
    const res = await close(json({ clientId: 'other-co', reporter_email: 'evil@x.test', reporter_name: 'Evil', reason: ' done ' }), ctx())
    expect(res.status).toBe(200)
    const [url, init] = hubFetch.mock.calls[0]
    expect(url).toBe('https://hub.test/api/public/client-tickets/SUP-0041/close')
    expect(init.headers['x-client-user']).toBe('sam@acme.test')
    expect(JSON.parse(init.body)).toEqual({ clientId: 'acme-test', reporter_name: 'Sam Client', reporter_email: 'sam@acme.test', reason: 'done' })
  })

  it('forwards reply files as multipart with a request id', async () => {
    const form = new FormData()
    form.append('message', 'Here is the screen')
    form.append('request_id', 'abcd-1234-efgh')
    form.append('clientId', 'other-co')
    form.append('file', new File([new Uint8Array(10)], 'a.png', { type: 'image/png' }))
    form.append('file', new File([new Uint8Array(10)], 'b.png', { type: 'image/png' }))
    const res = await reply(new NextRequest('https://site.test/x', { method: 'POST', body: form }), ctx())
    expect(res.status).toBe(200)
    const sent = hubFetch.mock.calls[0][1].body as FormData
    expect(sent.get('clientId')).toBe('acme-test')
    expect(sent.get('reporter_email')).toBe('sam@acme.test')
    expect(sent.get('request_id')).toBe('abcd-1234-efgh')
    expect(sent.getAll('file')).toHaveLength(2)
  })

  it('rejects an empty reply and a bad image, and makes a request id when none is sent', async () => {
    expect((await reply(json({ message: '  ' }), ctx())).status).toBe(400)
    const form = new FormData()
    form.append('message', 'hi')
    form.append('file', new File(['x'], 'a.pdf', { type: 'application/pdf' }))
    expect((await reply(new NextRequest('https://site.test/x', { method: 'POST', body: form }), ctx())).status).toBe(400)
    expect(hubFetch).not.toHaveBeenCalled()
    await reply(json({ message: 'hi' }), ctx())
    expect((hubFetch.mock.calls[0][1].body as FormData).get('request_id')).toMatch(/^[A-Za-z0-9-]{8,64}$/)
  })

  it('says a ticket closed over 14 days ago cannot be reopened', async () => {
    hubFetch.mockResolvedValueOnce(new Response(JSON.stringify({ error: 'x', reason: 'reopen_expired' }), { status: 409 }))
    const res = await reopen(json({}), ctx())
    expect(res.status).toBe(409)
    expect((await res.json()).error).toBe('This ticket was closed more than 14 days ago. Please raise a new ticket and mention SUP-0041.')
  })

  it('answers 502 when the hub is unreachable', async () => {
    hubFetch.mockRejectedValueOnce(new Error('down'))
    expect((await close(json({}), ctx())).status).toBe(502)
  })

  it('proxies a file with the session client and 404s another company\'s', async () => {
    hubFetch.mockResolvedValueOnce(new Response('bytes', { status: 200, headers: { 'content-type': 'image/png' } }))
    const res = await file(new NextRequest('https://site.test/x'), { params: Promise.resolve({ ref: 'SUP-0041', id: 'f1' }) })
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/png')
    expect(hubFetch.mock.calls[0][0]).toBe('https://hub.test/api/public/client-tickets/SUP-0041/files/f1?clientId=acme-test')
    hubFetch.mockResolvedValueOnce(new Response('{}', { status: 404 }))
    expect((await file(new NextRequest('https://site.test/x'), { params: Promise.resolve({ ref: 'SUP-0041', id: 'f2' }) })).status).toBe(404)
    expect((await file(new NextRequest('https://site.test/x'), { params: Promise.resolve({ ref: 'SUP-0041', id: '../x' }) })).status).toBe(404)
  })
})
