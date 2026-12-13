import type { ClientProject, DateStatus, ProjectArea, StageState, WaitingItem } from '@/lib/client-project'
import { BOOKING_URL } from '@/lib/constants'

const SUPPORT_EMAIL = 'support@decodedops.co.uk'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function fmtDate(v: string | null): string {
  if (!v) return ''
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

const card = 'bg-white border border-[#d4e8f0] rounded-xl'
const h2 = 'text-sm font-semibold text-[#5a7d8f] uppercase tracking-wider mb-4'
const colHead = 'text-[11px] font-semibold uppercase tracking-wider text-[#5a7d8f] mb-2'

function Tag({ children, tone }: { children: React.ReactNode; tone: 'live' | 'held' }) {
  const cls = tone === 'live'
    ? 'bg-[#219EBC]/10 text-[#023047] border-[#219EBC]/30'
    : 'bg-[#FFB703]/15 text-[#023047] border-[#FFB703]/40'
  return <span className={`ml-2 text-[10px] font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap ${cls}`}>{children}</span>
}

function daysAgo(v: string | null, now: Date): number | null {
  if (!v) return null
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return null
  return Math.floor((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())) / 86_400_000)
}

function StatusChip({ status }: { status: DateStatus }) {
  if (!status) return null
  const tone: Record<Exclude<DateStatus, ''>, string> = {
    'Done': 'bg-[#023047] text-white border-[#023047]',
    'On track': 'bg-[#219EBC]/10 text-[#023047] border-[#219EBC]/30',
    'Planned': 'bg-white text-[#5a7d8f] border-[#d4e8f0]',
    'Later than planned': 'bg-[#FFB703]/15 text-[#023047] border-[#FFB703]/40',
    'Date being confirmed': 'bg-white text-[#5a7d8f] border-[#d4e8f0]',
  }
  return <span data-status={status} className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border whitespace-nowrap ${tone[status]}`}>{status}</span>
}

/** Each waiting item carries one real way to answer: an email to support (it opens a ticket) or the booking page. */
function WaitingButton({ item }: { item: WaitingItem }) {
  const cls = 'inline-flex items-center justify-center text-sm font-semibold px-4 py-2 rounded-lg border border-[#219EBC] text-[#023047] hover:bg-[#219EBC]/10 whitespace-nowrap min-h-[44px]'
  if (item.action === 'book') {
    return <a className={cls} href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Book a time</a>
  }
  const href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(item.title)}`
  return <a className={cls} href={href}>{item.action === 'upload' ? 'Email the file' : 'Reply to Craig'}</a>
}

function StageBar({ stages }: { stages: ClientProject['stages'] }) {
  if (stages.length === 0) return null
  const dot: Record<StageState, string> = {
    done: 'bg-[#023047] border-[#023047]',
    now: 'bg-[#219EBC] border-[#219EBC]',
    todo: 'bg-white border-[#d4e8f0]',
  }
  return (
    <section aria-label="Stages" className={`${card} p-5 mb-6`}>
      <ol className="flex flex-col md:flex-row gap-4 md:gap-2">
        {stages.map(s => (
          <li key={s.label} data-state={s.state} className="flex md:flex-1 md:flex-col items-start gap-3 md:gap-2">
            <span className={`mt-1 w-3 h-3 rounded-full border-2 shrink-0 ${dot[s.state]}`} />
            <span>
              <span className="block text-sm font-semibold text-[#023047]">{s.label}</span>
              {s.sub && <span className="block text-xs text-[#5a7d8f]">{s.sub}</span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Tiles({ summary }: { summary: ClientProject['summary'] }) {
  const tiles = [
    { n: summary.done, label: 'Done', sub: `of which ${summary.live} ${summary.live === 1 ? 'is' : 'are'} live and in use` },
    { n: summary.working, label: 'Being worked on now', sub: '' },
    { n: summary.left, label: 'Left to do', sub: '' },
  ]
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      {tiles.map(t => (
        <div key={t.label} className={`${card} p-5`}>
          <div className="text-3xl font-bold text-[#023047]">{t.n}</div>
          <div className="text-sm font-medium text-[#023047]">{t.label}</div>
          {t.sub && <div className="text-xs text-[#5a7d8f]">{t.sub}</div>}
        </div>
      ))}
    </div>
  )
}

function AreaCard({ area }: { area: ProjectArea }) {
  const total = area.done.length + area.working.length + area.left.length
  return (
    <article className={`${card} p-5`} data-area={area.name}>
      <div className="flex items-baseline justify-between gap-3 mb-4">
        <h3 className="text-base font-bold text-[#023047]">{area.name}</h3>
        <span className="text-xs text-[#5a7d8f]">{area.done.length} of {total} done</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div>
          <h4 className={colHead}>Done</h4>
          <ul className="space-y-1.5 text-sm text-[#023047]">
            {area.done.length === 0 && <li className="text-[#5a7d8f]">Nothing yet</li>}
            {area.done.map(f => <li key={f.name}>{f.name}{f.live && <Tag tone="live">Live</Tag>}</li>)}
          </ul>
        </div>
        <div>
          <h4 className={colHead}>Working on</h4>
          <ul className="space-y-1.5 text-sm text-[#023047]">
            {area.working.length === 0 && <li className="text-[#5a7d8f]">Nothing</li>}
            {area.working.map(f => <li key={f.name}>{f.name}{f.held && <Tag tone="held">held for a check</Tag>}</li>)}
          </ul>
        </div>
        <div>
          <h4 className={colHead}>Left to do</h4>
          <ul className="space-y-1.5 text-sm text-[#023047]">
            {area.left.length === 0 && <li className="text-[#5a7d8f]">Nothing</li>}
            {area.left.map(f => <li key={f}>{f}</li>)}
          </ul>
        </div>
        <div>
          <h4 className={colHead}>When</h4>
          {area.when.label && <p className="text-sm font-medium text-[#023047]">{area.when.label}</p>}
          {area.when.note && <p className="text-xs text-[#5a7d8f]">{area.when.note}</p>}
        </div>
      </div>
    </article>
  )
}

export function ProjectEmpty() {
  return (
    <div className={`${card} p-8 text-center`} data-variant="empty">
      <h2 className="text-lg font-bold text-[#023047] mb-2">Nothing to show here yet</h2>
      <p className="text-sm text-[#5a7d8f]">
        When your project plan is ready it will appear on this page. Your documents are in the document library.
      </p>
    </div>
  )
}

export function ProjectStatus({ project, now = new Date() }: { project: ClientProject; now?: Date }) {
  const { areas, summary } = project
  const allLive = areas.length > 0 && areas.every(a => a.working.length === 0 && a.left.length === 0 && a.done.length > 0 && a.done.every(f => f.live))
  const updated = fmtDate(project.updated_at)

  return (
    <div data-variant={areas.length === 0 ? 'no-features' : allLive ? 'all-live' : 'mid-delivery'}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#023047] mb-2">Your project</h1>
        <p className="text-[#5a7d8f]">
          {project.client_name ? `${project.client_name} · ` : ''}{project.name}.{updated && <> Updated {updated}.</>}{' '}
          This page is read from our delivery board every morning, so it matches what we are working on.
        </p>
        {allLive && (
          <p className="mt-3 text-[#023047] font-medium">Everything in your signed scope is live.</p>
        )}
      </div>

      <StageBar stages={project.stages} />
      {areas.length > 0 && <Tiles summary={summary} />}

      <section className="mb-8">
        <h2 className={h2}>Dates we are working to</h2>
        {project.milestones.length === 0 ? (
          <p className="text-sm text-[#5a7d8f]">Dates will appear here once they are agreed.</p>
        ) : (
          <ul className={`${card} divide-y divide-[#d4e8f0]`}>
            {project.milestones.map((m, i) => (
              <li key={`${m.title}-${i}`} className="p-4 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                <span className="text-sm font-medium text-[#5a7d8f] sm:w-36 shrink-0">{fmtDate(m.date) || 'To be confirmed'}</span>
                <span className="text-sm text-[#023047] flex-1">{m.title}</span>
                <StatusChip status={m.status || (m.date ? '' : 'Date being confirmed')} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mb-8">
        <h2 className={h2}>Waiting on you</h2>
        {project.waiting_on_you.length === 0 ? (
          <p className="text-sm text-[#5a7d8f]">
            {project.waiting_elsewhere
              ? 'What we need from you is listed in your weekly report.'
              : 'Nothing is waiting on you right now.'}
          </p>
        ) : (
          <>
            <ul className={`${card} divide-y divide-[#d4e8f0]`}>
              {project.waiting_on_you.map((w, i) => {
                const asked = fmtDate(w.asked_on)
                const days = daysAgo(w.asked_on, now)
                return (
                  <li key={`${w.title}-${i}`} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex-1">
                      <span className="block text-sm font-semibold text-[#023047]">{w.title}</span>
                      <span className="block text-xs text-[#5a7d8f]">
                        {w.why}{w.why && asked ? ' ' : ''}
                        {asked && <>Asked on {asked}{days !== null && days > 1 ? `, ${days} days ago` : ''}.</>}
                      </span>
                    </div>
                    <WaitingButton item={w} />
                  </li>
                )
              })}
            </ul>
            {project.waiting_elsewhere && (
              <p className="mt-3 text-xs text-[#5a7d8f]">Anything else we need from you is in your weekly report.</p>
            )}
          </>
        )}
      </section>

      <section className="mb-8">
        <h2 className={h2}>What is built and what is left, by area</h2>
        {areas.length === 0 ? (
          <div className={`${card} p-6`}>
            <h3 className="text-base font-bold text-[#023047] mb-1">Your feature list is being prepared</h3>
            <p className="text-sm text-[#5a7d8f]">
              We are listing every feature in your signed scope. It will show here, area by area, as soon as it is ready.
            </p>
          </div>
        ) : (
          <div className="space-y-4">{areas.map(a => <AreaCard key={a.name} area={a} />)}</div>
        )}
        {areas.length > 0 && (
          <p className="mt-4 text-xs text-[#5a7d8f]">
            Live means in daily use. Done means finished and checked by us, waiting for a release. Questions? Reply to your weekly report or use Support.
          </p>
        )}
      </section>

      {allLive && (
        <section className={`${card} p-6`}>
          <h2 className="text-base font-bold text-[#023047] mb-1">What happens next</h2>
          <p className="text-sm text-[#5a7d8f]">
            Your scope is complete. If you want to add something, tell us and we will agree it with you before any work starts.
          </p>
        </section>
      )}
    </div>
  )
}
