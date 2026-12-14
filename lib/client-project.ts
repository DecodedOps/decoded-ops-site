import { hubFetch } from '@/lib/hub-fetch'

export type StageState = 'done' | 'now' | 'todo'

export interface ProjectStage { label: string; sub: string; state: StageState }
export type DateStatus = 'Done' | 'On track' | 'Planned' | 'Later than planned' | 'Date being confirmed' | ''
export interface ProjectMilestone { date: string | null; label: string; title: string; state: string; status: DateStatus }
export type WaitingAction = 'reply' | 'upload' | 'book'
export interface WaitingItem { title: string; why: string; asked_on: string | null; action: WaitingAction }
export interface AreaDone { name: string; live: boolean }
export interface AreaWorking { name: string; held: boolean }
export interface ProjectArea {
  name: string
  done: AreaDone[]
  working: AreaWorking[]
  left: string[]
  when: { label: string; note: string }
}
export interface ClientProject {
  name: string
  client_name: string
  updated_at: string | null
  stages: ProjectStage[]
  summary: { done: number; live: number; working: number; left: number }
  milestones: ProjectMilestone[]
  waiting_on_you: WaitingItem[]
  /** We are waiting on things the hub has no client wording for yet: point to the weekly report. */
  waiting_elsewhere: boolean
  areas: ProjectArea[]
}

const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const DATE_STATUSES: DateStatus[] = ['Done', 'On track', 'Planned', 'Later than planned', 'Date being confirmed']
const obj = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {}

/** Turns the hub answer into a ClientProject. Any field may be missing; returns null when there is no project. */
export function normaliseClientProject(raw: unknown): ClientProject | null {
  const p = obj(obj(raw).project)
  if (!obj(raw).project || Object.keys(p).length === 0) return null

  const areas: ProjectArea[] = arr(p.areas)
    .map(obj)
    .filter(a => str(a.name))
    .map(a => ({
      name: str(a.name),
      done: arr(a.done).map(obj).filter(x => str(x.name)).map(x => ({ name: str(x.name), live: x.live === true })),
      working: arr(a.working).map(obj).filter(x => str(x.name)).map(x => ({ name: str(x.name), held: x.held === true })),
      left: arr(a.left).filter((x): x is string => typeof x === 'string' && x.length > 0),
      when: { label: str(obj(a.when).label), note: str(obj(a.when).note) },
    }))

  const countedDone = areas.reduce((n, a) => n + a.done.length, 0)
  const s = obj(p.summary)
  return {
    name: str(p.name) || 'Your project',
    client_name: str(p.client_name),
    updated_at: str(p.updated_at) || null,
    stages: arr(p.stages).map(obj).filter(x => str(x.label)).map(x => ({
      label: str(x.label),
      sub: str(x.sub),
      state: x.state === 'done' || x.state === 'now' ? x.state : 'todo',
    })),
    summary: {
      done: s.done === undefined ? countedDone : num(s.done),
      live: num(s.live),
      working: num(s.working),
      left: num(s.left),
    },
    // A milestone needs a title: the hub sends only titles written for the client.
    milestones: arr(p.milestones).map(obj).filter(x => str(x.title)).map(x => ({
      date: str(x.date) || null,
      label: str(x.label),
      title: str(x.title),
      state: str(x.state),
      status: DATE_STATUSES.find(d => d === x.status) ?? '',
    })),
    waiting_on_you: arr(p.waiting_on_you).map(obj).filter(x => str(x.title)).map(x => ({
      title: str(x.title),
      why: str(x.why),
      asked_on: str(x.asked_on) || null,
      action: x.action === 'upload' || x.action === 'book' ? x.action : 'reply',
    })),
    waiting_elsewhere: p.waiting_elsewhere === true,
    areas,
  }
}

/**
 * Server-only. The clientId must come from the session.
 * `failed` is true when the hub could not be reached or answered badly; a null project with
 * `failed: false` means there is genuinely no project.
 */
export async function loadClientProject(clientId: string): Promise<{ project: ClientProject | null; failed: boolean }> {
  const hubUrl = process.env.HUB_API_URL
  if (!hubUrl) return { project: null, failed: true }
  if (!clientId) return { project: null, failed: false }
  try {
    const res = await hubFetch(`${hubUrl}/api/public/client-project?clientId=${encodeURIComponent(clientId)}`, { cache: 'no-store' })
    if (!res.ok) return { project: null, failed: true }
    return { project: normaliseClientProject(await res.json()), failed: false }
  } catch {
    return { project: null, failed: true }
  }
}

/** Any failure reads as "no project". Use loadClientProject when the page must tell the two apart. */
export async function fetchClientProject(clientId: string): Promise<ClientProject | null> {
  return (await loadClientProject(clientId)).project
}
