import { describe, it, expect } from 'vitest'
import { checkRaise, raiseFailure, ticketClientId } from './portal-tickets'

describe('portal tickets', () => {
  it('only a client account can see or raise tickets', () => {
    expect(ticketClientId('example-co')).toBe('example-co')
    expect(ticketClientId('admin')).toBeNull()
    expect(ticketClientId('client')).toBeNull()
    expect(ticketClientId(undefined)).toBeNull()
    expect(ticketClientId('../x')).toBeNull()
  })

  it('a raise needs a title and details, trimmed', () => {
    expect(checkRaise({ title: '  Banner wrong ', details: ' Shows last season. ' })).toEqual({ ok: true, title: 'Banner wrong', details: 'Shows last season.' })
    expect(checkRaise({ title: '', details: 'x' }).ok).toBe(false)
    expect(checkRaise({ title: 'x', details: '' }).ok).toBe(false)
    expect(checkRaise({ title: 'x'.repeat(141), details: 'y' }).ok).toBe(false)
  })

  it('maps hub failures to what the client should read', () => {
    expect(raiseFailure(404, 'Unknown client')).toEqual({ status: 403, error: expect.stringContaining('not linked to a company yet') })
    expect(raiseFailure(400, 'Title is required')).toEqual({ status: 400, error: 'Title is required' })
    expect(raiseFailure(400).status).toBe(400)
    expect(raiseFailure(429)).toEqual({ status: 429, error: 'Too many requests. Please wait a minute and try again.' })
    for (const s of [500, 502, 503, 401]) {
      expect(raiseFailure(s, 'boom')).toEqual({ status: 502, error: expect.stringContaining('could not reach the support desk') })
    }
  })
})
