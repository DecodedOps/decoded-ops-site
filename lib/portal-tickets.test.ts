import { describe, it, expect } from 'vitest'
import { checkRaise, ticketClientId } from './portal-tickets'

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
})
