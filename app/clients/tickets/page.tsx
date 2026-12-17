import { getPortalSession } from '@/lib/portal-preview'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { hubFetch } from '@/lib/hub-fetch'
import { EMPTY_TICKETS, WAITING_STAGE, expectedText, finishedText, parseTicketList, recentlyFinished, ticketClientId, ticketCounts, type PortalTicket, type PortalTicketList } from '@/lib/portal-tickets'
import RaiseTicket from './RaiseTicket'

interface SessionUser {
  name?: string | null
  email?: string | null
  clientId?: string
}

// null = the hub could not be read (down, busy or refusing). The page says so: an empty list would
// tell a client with open tickets that they have none.
async function fetchTickets(clientId: string): Promise<PortalTicketList | null> {
  const hubUrl = process.env.HUB_API_URL
  if (!hubUrl) return null
  try {
    const res = await hubFetch(`${hubUrl}/api/public/client-tickets?clientId=${encodeURIComponent(clientId)}`, { cache: 'no-store' })
    if (!res.ok) return null
    return parseTicketList(await res.json())
  } catch {
    return null
  }
}

function OpenRow({ t }: { t: PortalTicket }) {
  const waiting = t.stage === WAITING_STAGE
  const raised = t.raisedBy && t.raisedOn ? `Raised by ${t.raisedBy} · ${t.raisedOn}` : null
  // A date gets "Expected" in front; words such as "Date to follow" are shown as sent.
  const when = expectedText(t.when)
  const detail = waiting && t.need ? t.need : when || null
  return (
    <li className="flex items-start justify-between gap-4 p-4 border-t border-[#d4e8f0] first:border-t-0">
      <div className="min-w-0">
        <div className="text-xs font-semibold text-[#219EBC]">{t.ref}</div>
        <Link href={`/clients/tickets/${t.ref}`} className="font-semibold text-[#023047] hover:text-[#219EBC]">{t.title}</Link>
        {raised && <div className="text-sm text-[#5a7d8f]">{raised}</div>}
      </div>
      <div className="text-right text-sm max-w-[45%]">
        <div className={waiting ? 'text-[#b07800] font-semibold' : 'text-[#023047] font-medium'}>{t.stage}</div>
        {detail && <div className="text-[#5a7d8f]">{detail}</div>}
      </div>
    </li>
  )
}

function DoneRow({ t }: { t: PortalTicket }) {
  return (
    <li className="flex items-start justify-between gap-4 p-4 border-t border-[#d4e8f0] first:border-t-0">
      <div className="min-w-0">
        <div className="text-xs font-semibold text-[#219EBC]">{t.ref}</div>
        <Link href={`/clients/tickets/${t.ref}`} className="font-semibold text-[#023047] hover:text-[#219EBC]">{t.title}</Link>
      </div>
      <div className="text-right text-sm text-[#5a7d8f] max-w-[45%]">{finishedText(t)}</div>
    </li>
  )
}

function Summary({ items }: { items: string[] }) {
  if (!items.length) return null
  return <p className="text-sm text-[#5a7d8f] mb-6">{items.join(' · ')}</p>
}

export default async function ClientTicketsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams
  const session = await getPortalSession()
  if (!session?.user) redirect('/clients/login')
  const user = session.user as SessionUser
  const clientId = ticketClientId(user.clientId)
  const loaded = clientId ? await fetchTickets(clientId) : EMPTY_TICKETS
  const loadFailed = loaded === null
  const tickets = loaded ?? EMPTY_TICKETS
  // A busy fortnight can close a hundred tickets; the open view shows the latest few and links to the rest.
  const finished = recentlyFinished(tickets)
  const counts = ticketCounts(tickets)
  const hasClosed = Array.isArray(tickets.closed)
  const showClosed = tab === 'closed' && hasClosed
  const summary = [
    `${counts.withUs} with us`,
    `${counts.waitingOnYou} waiting on you`,
    ...(tickets.counts?.fixed30 !== undefined || tickets.recent.length ? [`${counts.fixed30} fixed in the last 30 days`] : []),
  ]
  const tabClass = (on: boolean) =>
    `px-4 py-2 text-sm font-semibold border-b-2 -mb-px ${on ? 'border-[#219EBC] text-[#023047]' : 'border-transparent text-[#5a7d8f] hover:text-[#023047]'}`

  return (
    <main className="min-h-screen bg-[#F8F9FA]">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <Link href="/clients/dashboard" className="inline-flex items-center gap-1 text-sm text-[#5a7d8f] hover:text-[#023047] mb-8">
          <ArrowLeft size={14} /> Back to your portal
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#023047] mb-2">Your tickets</h1>
            <p className="text-[#5a7d8f]">Everything you or your team have asked us for, and where each one is.</p>
          </div>
          {clientId && !session.preview ? <RaiseTicket /> : null}
        </div>

        {!clientId ? (
          <p className="text-[#5a7d8f]">Tickets show here for client accounts.</p>
        ) : loadFailed ? (
          <div role="status" className="p-5 rounded-xl border border-[#d4e8f0] bg-white text-[#023047]">
            <p className="font-semibold mb-1">We could not load your tickets just now.</p>
            <p className="text-sm text-[#5a7d8f]">
              Nothing is lost. Please refresh in a minute, or email support@decodedops.co.uk. You can still raise a ticket.
            </p>
          </div>
        ) : (
          <>
            <Summary items={summary} />
            {hasClosed && (
              <nav aria-label="Ticket lists" className="flex gap-2 border-b border-[#d4e8f0] mb-6">
                <Link href="/clients/tickets" aria-current={!showClosed ? 'page' : undefined} className={tabClass(!showClosed)}>Open {counts.open}</Link>
                <Link href="/clients/tickets?tab=closed" aria-current={showClosed ? 'page' : undefined} className={tabClass(showClosed)}>
                  Closed{counts.closed !== undefined ? ` ${counts.closed}` : ''}
                </Link>
              </nav>
            )}
            {showClosed ? (
              tickets.closed!.length ? (
                <ul className="bg-white border border-[#d4e8f0] rounded-xl mb-10">{tickets.closed!.map((t) => <DoneRow key={t.ref} t={t} />)}</ul>
              ) : (
                <p className="text-[#5a7d8f]">Nothing closed yet.</p>
              )
            ) : (
              <>
                <section className="mb-10">
                  {!hasClosed && <h2 className="text-sm font-semibold text-[#5a7d8f] uppercase tracking-wider mb-3">Open ({counts.open})</h2>}
                  {tickets.open.length ? (
                    <ul className="bg-white border border-[#d4e8f0] rounded-xl">{tickets.open.map((t) => <OpenRow key={t.ref} t={t} />)}</ul>
                  ) : (
                    <p className="text-[#5a7d8f]">Nothing open. Raise a ticket any time.</p>
                  )}
                </section>
                {finished.rows.length > 0 && (
                  <section>
                    <h2 className="text-sm font-semibold text-[#5a7d8f] uppercase tracking-wider mb-3">Recently finished</h2>
                    <ul className="bg-white border border-[#d4e8f0] rounded-xl">{finished.rows.map((t) => <DoneRow key={t.ref} t={t} />)}</ul>
                    {finished.more && hasClosed && (
                      <p className="text-sm mt-3">
                        <Link href="/clients/tickets?tab=closed" className="text-[#219EBC] font-medium hover:text-[#023047]">
                          See everything that is closed
                        </Link>
                      </p>
                    )}
                  </section>
                )}
              </>
            )}
            <p className="text-xs text-[#5a7d8f] mt-8">
              Expected dates are when we plan to have each one ready for you to check. They move if the work ahead of them moves.
            </p>
          </>
        )}
      </div>
    </main>
  )
}
