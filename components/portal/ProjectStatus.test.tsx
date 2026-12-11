import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { ProjectEmpty, ProjectStatus } from './ProjectStatus'
import { fetchClientProject, normaliseClientProject } from '@/lib/client-project'

const base = {
  name: 'Order system', client_name: 'Sample', updated_at: '2026-12-10T09:00:00Z',
  stages: [{ label: 'Scope', sub: 'Done', state: 'done' }, { label: 'Build', sub: 'Now', state: 'now' }, { label: 'Live', sub: '', state: 'todo' }],
  summary: { done: 1, live: 1, working: 1, left: 1 },
  milestones: [{ date: '2026-12-20', label: 'Release', title: 'First release', state: 'todo' }, { date: null, label: 'Go live', title: 'Whole system', state: 'todo' }],
  waiting_on_you: [],
  areas: [{ name: 'Orders', done: [{ name: 'Order entry', live: true }], working: [{ name: 'Proofing', held: true }], left: ['Invoicing'], when: { label: 'Jan 2027', note: 'after the check' } }],
}
const render = (p: unknown) => renderToStaticMarkup(<ProjectStatus project={normaliseClientProject({ project: p })!} />)

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs() })

describe('normaliseClientProject', () => {
  it('returns null for the not-switched-on answer and junk', () => {
    expect(normaliseClientProject({ project: null, phases: [], unscheduled_milestones: [] })).toBeNull()
    expect(normaliseClientProject(null)).toBeNull()
    expect(normaliseClientProject({ project: {} })).toBeNull()
  })
  it('tolerates missing fields', () => {
    const p = normaliseClientProject({ project: { name: 'X' } })!
    expect(p.areas).toEqual([])
    expect(p.stages).toEqual([])
  })
})

describe('ProjectStatus', () => {
  it('renders mid-delivery', () => {
    const html = render(base)
    expect(html).toContain('data-variant="mid-delivery"')
    expect(html).toContain('of which 1 is live and in use')
    expect(html).toContain('Date being confirmed')
    expect(html).toContain('20 Dec 2026')
    expect(html).toContain('held for a check')
    expect(html).toContain('1 of 3 done')
    expect(html).toContain('Nothing is waiting on you right now.')
    expect(html).not.toContain('Everything in your signed scope is live')
  })
  it('renders empty areas', () => {
    const html = render({ ...base, areas: [] })
    expect(html).toContain('Your feature list is being prepared')
    expect(html).toContain('data-variant="no-features"')
  })
  it('renders all live', () => {
    const html = render({ ...base, areas: [{ ...base.areas[0], working: [], left: [] }], waiting_on_you: [{ title: 'Sign off', asked_on: '2026-12-01' }] })
    expect(html).toContain('Everything in your signed scope is live')
    expect(html).toContain('What happens next')
    expect(html).toContain('Sign off')
  })
  it('renders the null variant without error text', () => {
    const html = renderToStaticMarkup(<ProjectEmpty />)
    expect(html).toContain('Nothing to show here yet')
    expect(html).not.toMatch(/error|stack/i)
  })
})

describe('fetchClientProject', () => {
  it('returns the project from a mocked hub and sends the session client id', async () => {
    vi.stubEnv('HUB_API_URL', 'http://hub.test')
    const f = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ project: base }) })
    vi.stubGlobal('fetch', f)
    const p = await fetchClientProject('hanicks')
    expect(p?.areas).toHaveLength(1)
    expect(String(f.mock.calls[0][0])).toContain('/api/public/client-project?clientId=hanicks')
  })
  it('returns null on hub failure or throw', async () => {
    vi.stubEnv('HUB_API_URL', 'http://hub.test')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) }))
    expect(await fetchClientProject('a')).toBeNull()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')))
    expect(await fetchClientProject('a')).toBeNull()
  })
})
