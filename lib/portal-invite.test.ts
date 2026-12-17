import { describe, it, expect } from 'vitest'
import {
  makeSetPasswordToken, readSetPasswordToken, verifySetPasswordToken,
  checkNewPassword, checkPortalUserInput,
} from '@/lib/portal-invite'
import { isPublicClientPath } from '@/lib/portal-paths'

const secret = 'test-secret'
const now = new Date('2026-12-13T12:00:00Z')
const make = (hash = 'hash-1', userId = 'user-1') =>
  makeSetPasswordToken({ userId, passwordHash: hash, secret, now }).token

describe('set-password token', () => {
  it('round trips', () => {
    const t = make()
    expect(readSetPasswordToken(t)).toMatchObject({ userId: 'user-1' })
    expect(verifySetPasswordToken({ token: t, passwordHash: 'hash-1', secret, now })).toBe('ok')
  })
  it('expires after 14 days', () => {
    const t = make()
    const later = new Date(now.getTime() + 15 * 86400_000)
    expect(verifySetPasswordToken({ token: t, passwordHash: 'hash-1', secret, now: later })).toBe('expired')
  })
  it('dies when the password hash changes', () => {
    expect(verifySetPasswordToken({ token: make(), passwordHash: 'hash-2', secret, now })).toBe('invalid')
  })
  it('rejects the wrong secret, tampered user id, expiry and signature', () => {
    const t = make()
    expect(verifySetPasswordToken({ token: t, passwordHash: 'hash-1', secret: 'other', now })).toBe('invalid')
    const p = t.split('.')
    expect(verifySetPasswordToken({ token: [p[0], 'user-2', p[2], p[3]].join('.'), passwordHash: 'hash-1', secret, now })).toBe('invalid')
    expect(verifySetPasswordToken({ token: [p[0], p[1], String(Number(p[2]) + 1000), p[3]].join('.'), passwordHash: 'hash-1', secret, now })).toBe('invalid')
    expect(verifySetPasswordToken({ token: [p[0], p[1], p[2], p[3].slice(0, -1) + (p[3].endsWith('A') ? 'B' : 'A')].join('.'), passwordHash: 'hash-1', secret, now })).toBe('invalid')
  })
  it('refuses malformed tokens', () => {
    expect(readSetPasswordToken('nope')).toBeNull()
    expect(readSetPasswordToken(undefined)).toBeNull()
    expect(readSetPasswordToken('v2.a.1.' + 'x'.repeat(43))).toBeNull()
  })
})

describe('checkNewPassword', () => {
  it('enforces length and whitespace', () => {
    expect(checkNewPassword('short').ok).toBe(false)
    expect(checkNewPassword(' '.repeat(20)).ok).toBe(false)
    expect(checkNewPassword('a'.repeat(201)).ok).toBe(false)
    expect(checkNewPassword('a'.repeat(12))).toEqual({ ok: true })
  })
})

describe('checkPortalUserInput', () => {
  it('normalises and validates', () => {
    expect(checkPortalUserInput({ email: ' Someone@Example.com ', name: ' A B ', clientId: 'acme-test' }))
      .toEqual({ ok: true, email: 'someone@example.com', name: 'A B', clientId: 'acme-test' })
    expect(checkPortalUserInput({ email: 'x', name: 'A', clientId: 'acme-test' }).ok).toBe(false)
    expect(checkPortalUserInput({ email: 'a@example.com', name: '', clientId: 'acme-test' }).ok).toBe(false)
    expect(checkPortalUserInput({ email: 'a@example.com', name: 'A', clientId: 'admin' }).ok).toBe(false)
    expect(checkPortalUserInput({ email: 'a@example.com', name: 'A', clientId: 'client' }).ok).toBe(false)
    expect(checkPortalUserInput({ email: 'a@example.com', name: 'A', clientId: 'Bad Id' }).ok).toBe(false)
  })
})

describe('isPublicClientPath', () => {
  it('lets only login, set-password and forgot-password through', () => {
    expect(isPublicClientPath('/clients/login')).toBe(true)
    expect(isPublicClientPath('/clients/set-password')).toBe(true)
    expect(isPublicClientPath('/clients/forgot-password')).toBe(true)
    expect(isPublicClientPath('/clients/forgot-password/x')).toBe(false)
    expect(isPublicClientPath('/clients/dashboard')).toBe(false)
    expect(isPublicClientPath('/clients/set-password/x')).toBe(false)
  })
})
