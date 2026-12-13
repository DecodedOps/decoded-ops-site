import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { hubFetch } from '@/lib/hub-fetch'
import { EMPTY_TICKETS, ticketClientId, type PortalTicket, type PortalTicketList } from '@/lib/portal-tickets'
import RaiseTicket from './RaiseTicket'

interface SessionUser {
  name?: string | null
  email?: string | null
  clientId?: string
}

async function fetchTickets(clientId: string): Promise<PortalTicketList> {
  const hubUrl = process.env.HUB_API_URL
  if (!hubUrl) return EMPTY_TICKETS
  try {
    const res = await hubFetch(`${hubUrl}/api/public/client-tickets?clientId=${encodeURIComponent(clientId)}`, { cache: 'no-store' })
    if (!res.ok) return EMPTY_TICKETS
    const data = await res.json()
    return { open: data.open || [], recent: data.recent || [] }
  } catch {
    return EMPTY_TICKETS
  }
}

function TicketRow({ t }: { t: PortalTicket }) {
  const waiting = t.stage === 'Waiting on you'
  return (
    <li className="flex items-start justify-between gap-4 p-4 border-t border-[#d4e8f0] first:border-t-0">
      <div className="min-w-0">
        <div className="text-xs font-semibold text-[#219EBC]">{t.ref}</div>
        <div className="font-semibold text-[#023047]">{t.title}</div>
        <div className={`text-sm ${waiting ? 'text-[#b07800] font-medium' : 'text-[#5a7d8f]'}`}>{t.stage}</div>
      </div>
      <div className="text-right text-sm text-[#023047] whitespace-nowrap">{t.when}</div>
    </li>
  )
}

export default async function ClientTicketsPage() {
  const session = await auth()
  if (!session?.user) redirect('/clients/login')
  const user = session.user as SessionUser
  const clientId = ticketClientId(user.clientId)
  const tickets = clientId ? await fetchTickets(clientId) : EMPTY_TICKETS

  return (
    <main className="min-h-screen bg-[#F8F9FA]">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <Link href="/clients/dashboard" className="inline-flex items-center gap-1 text-sm text-[#5a7d8f] hover:text-[#023047] mb-8">
          <ArrowLeft size={14} /> Back to your portal
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#023047] mb-2">Your tickets</h1>
            <p className="text-[#5a7d8f]">Everything you have asked us for, where it stands, and when to expect it.</p>
          </div>
          {clientId ? <RaiseTicket /> : null}
        </div>

        {!clientId ? (
          <p className="text-[#5a7d8f]">Tickets show here for client accounts.</p>
        ) : (
          <>
            <section className="mb-10">
              <h2 className="text-sm font-semibold text-[#5a7d8f] uppercase tracking-wider mb-3">Open ({tickets.open.length})</h2>
              {tickets.open.length ? (
                <ul className="bg-white border border-[#d4e8f0] rounded-xl">{tickets.open.map((t) => <TicketRow key={t.ref} t={t} />)}</ul>
              ) : (
                <p className="text-[#5a7d8f]">Nothing open. Raise a ticket any time.</p>
              )}
            </section>
            {tickets.recent.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-[#5a7d8f] uppercase tracking-wider mb-3">Fixed recently</h2>
                <ul className="bg-white border border-[#d4e8f0] rounded-xl">{tickets.recent.map((t) => <TicketRow key={t.ref} t={t} />)}</ul>
              </section>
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
