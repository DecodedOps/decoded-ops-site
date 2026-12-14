import { describe, it, expect } from 'vitest'
import { checkRaise, checkScreenshot, checkScreenshots, expectedText, finishedText, parseTicketList, raiseFailure, recentlyFinished, ticketClientId, ticketCounts, type PortalTicket } from './portal-tickets'

describe('portal tickets', () => {
  it('only a client account can see or raise tickets', () => {
    expect(ticketClientId('example-co')).toBe('example-co')
    expect(ticketClientId('admin')).toBeNull()
    expect(ticketClientId('client')).toBeNull()
    expect(ticketClientId(undefined)).toBeNull()
    expect(ticketClientId('../x')).toBeNull()
  })

  it('a raise needs a title and details, trimmed', () => {
    expect(checkRaise({ title: '  Banner wrong ', details: ' Shows last season. ' })).toEqual({ ok: true, title: 'Banner wrong', details: 'Shows last season.', urgency: 'this-week' })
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

  it('urgency defaults to this week and must be one of the three', () => {
    expect(checkRaise({ title: 'a', details: 'b', urgency: 'stopping-us' })).toMatchObject({ ok: true, urgency: 'stopping-us' })
    expect(checkRaise({ title: 'a', details: 'b', urgency: 'can-wait' })).toMatchObject({ ok: true, urgency: 'can-wait' })
    expect(checkRaise({ title: 'a', details: 'b', urgency: '' })).toMatchObject({ ok: true, urgency: 'this-week' })
    expect(checkRaise({ title: 'a', details: 'b', urgency: 'now' }).ok).toBe(false)
  })

  it('several screenshots: up to 5, each checked, 20 MB together (card #440)', () => {
    const img = (size = 1000) => ({ type: 'image/png', size })
    expect(checkScreenshots([])).toBeNull()
    expect(checkScreenshots([img(), img(), img()])).toBeNull()
    expect(checkScreenshots([img(), img(), img(), img(), img(), img()])).toContain('up to 5')
    expect(checkScreenshots([img(), { type: 'application/pdf', size: 10 }])).toContain('png')
    expect(checkScreenshots([img(5 * 1024 * 1024), img(5 * 1024 * 1024), img(5 * 1024 * 1024), img(5 * 1024 * 1024), img(1)])).toContain('20 MB')
  })

  it('screenshots: images only, 5 MB at most', () => {
    expect(checkScreenshot({ type: 'image/png', size: 1000 })).toBeNull()
    expect(checkScreenshot({ type: 'image/gif', size: 5 * 1024 * 1024 })).toBeNull()
    expect(checkScreenshot({ type: 'image/png', size: 5 * 1024 * 1024 + 1 })).toContain('5 MB')
    expect(checkScreenshot({ type: 'application/pdf', size: 10 })).toContain('png')
  })

  const t = (stage: string, open = true): PortalTicket => ({ ref: 'SUP-1', title: 'x', stage, when: '', open })

  it('counts come from the hub when sent', () => {
    const c = ticketCounts({ open: [t('New')], recent: [], counts: { open: 3, closed: 24, withUs: 2, waitingOnYou: 1, fixed30: 6 } })
    expect(c).toEqual({ open: 3, closed: 24, withUs: 2, waitingOnYou: 1, fixed30: 6 })
  })

  it('counts are worked out from the lists when the hub sent none', () => {
    const c = ticketCounts({ open: [t('Waiting on you'), t('Being worked on'), t('Planned')], recent: [t('Fixed', false), t('Fixed', false)] })
    expect(c).toEqual({ open: 3, withUs: 2, waitingOnYou: 1, fixed30: 2, closed: undefined })
  })

  it('closed falls back to the closed list length, and a bad count is ignored', () => {
    const c = ticketCounts({ open: [], recent: [], closed: [t('Closed', false)], counts: { open: -1, waitingOnYou: Number.NaN } })
    expect(c).toMatchObject({ open: 0, waitingOnYou: 0, withUs: 0, closed: 1 })
  })

  it('parses a hub answer with missing fields', () => {
    expect(parseTicketList(null)).toEqual({ open: [], recent: [] })
    expect(parseTicketList({ open: 'no', recent: [t('x')] })).toEqual({ open: [], recent: [t('x')] })
    expect(parseTicketList({ open: [], recent: [], closed: [] }).closed).toEqual([])
  })
})

describe('portal ticket wording', () => {
  const row = (ref: string, stage: string, when: string): PortalTicket => ({ ref, title: 't', stage, when, open: false })

  it('words the expected date once', () => {
    expect(expectedText('Fri 4 Dec expected')).toBe('Expected Fri 4 Dec')
    expect(expectedText('Date to follow expected')).toBe('Date to follow')
    expect(expectedText('Today, 13 Dec')).toBe('Expected today, 13 Dec')
    expect(expectedText('Expected 4 Dec')).toBe('Expected 4 Dec')
    expect(expectedText('Your answer we need')).toBe('Your answer we need')
    expect(expectedText(undefined)).toBe('')
  })

  it('words a finished ticket with its stage and date', () => {
    expect(finishedText(row('SUP-1', 'Fixed and live', '27 Nov'))).toBe('Fixed and live 27 Nov')
    expect(finishedText(row('SUP-2', 'Closed', '19 Nov'))).toBe('Closed 19 Nov')
    expect(finishedText(row('SUP-3', 'Fixed', 'Closed 6 Dec'))).toBe('Closed 6 Dec')
    expect(finishedText(row('SUP-4', 'Fixed', ''))).toBe('Fixed')
  })

  it('shows the newest finished tickets first and says when there are more', () => {
    const closed = [1, 2, 3, 4, 5, 6, 7].map((n) => row(`SUP-${n}`, 'Closed', `${n} Dec`))
    const recent = [...closed].reverse()
    const got = recentlyFinished({ open: [], recent, closed })
    expect(got.rows.map((r) => r.ref)).toEqual(['SUP-1', 'SUP-2', 'SUP-3', 'SUP-4', 'SUP-5'])
    expect(got.more).toBe(true)
    // An older hub sends no closed list: fall back to what it did send.
    const old = recentlyFinished({ open: [], recent: recent.slice(0, 2) })
    expect(old.rows).toHaveLength(2)
    expect(old.more).toBe(false)
  })
})
