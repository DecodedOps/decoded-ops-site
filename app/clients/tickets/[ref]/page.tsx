import { getPortalSession } from '@/lib/portal-preview'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Paperclip } from 'lucide-react'
import { hubFetch } from '@/lib/hub-fetch'
import { parseTicketDetail, ticketClientId, validTicketRef, type PortalTicketDetail, type TicketMessage } from '@/lib/portal-tickets'
import TicketActions from './TicketActions'

interface SessionUser {
  name?: string | null
  email?: string | null
  clientId?: string
}

type Loaded = { kind: 'ok'; ticket: PortalTicketDetail } | { kind: 'missing' } | { kind: 'failed' }

async function fetchTicket(ref: string, clientId: string, email: string): Promise<Loaded> {
  const hubUrl = process.env.HUB_API_URL
  if (!hubUrl) return { kind: 'failed' }
  try {
    const res = await hubFetch(`${hubUrl}/api/public/client-tickets/${ref}?clientId=${encodeURIComponent(clientId)}`, {
      cache: 'no-store',
      headers: { 'x-client-user': email },
    })
    if (res.status === 404) return { kind: 'missing' }
    if (!res.ok) return { kind: 'failed' }
    const ticket = parseTicketDetail(await res.json())
    return ticket ? { kind: 'ok', ticket } : { kind: 'failed' }
  } catch {
    return { kind: 'failed' }
  }
}

const when = (iso: string) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' })
}
const day = (iso: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/London' })
}

function Message({ m, ref_ }: { m: TicketMessage; ref_: string }) {
  if (m.from === 'event') {
    return (
      <li className="text-center text-xs text-[#5a7d8f] py-2">
        {m.name} {m.text} {m.at && <span>· {when(m.at)}</span>}
      </li>
    )
  }
  const ours = m.from === 'us'
  return (
    <li className={`flex ${ours ? 'justify-start' : 'justify-end'}`}>
      <div className={`max-w-[85%] rounded-xl border p-4 ${ours ? 'bg-white border-[#d4e8f0]' : 'bg-[#e8f4f8] border-[#bfe0ec]'}`}>
        <div className="text-xs text-[#5a7d8f] mb-1">
          <span className="font-semibold text-[#023047]">{ours ? `${m.name || 'Decoded Ops'} (Decoded Ops)` : m.name || 'You'}</span>
          {m.at && <> · {when(m.at)}</>}
        </div>
        <p className="text-[#023047] whitespace-pre-wrap break-words">{m.text}</p>
        {m.files.length > 0 && (
          <ul className="mt-2 space-y-1">
            {m.files.map((f) => (
              <li key={f.id} className="text-sm">
                <a
                  href={`/api/clients/tickets/${ref_}/files/${encodeURIComponent(f.id)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#219EBC] hover:text-[#023047] underline"
                >
                  <Paperclip size={12} /> {f.name}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}

export default async function TicketDetailPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params
  const session = await getPortalSession()
  if (!session?.user) redirect('/clients/login')
  const user = session.user as SessionUser
  const clientId = ticketClientId(user.clientId)
  // A preview carries no portal user (decoded-ops-hub#488): it reads the ticket with no viewer
  // address, so nothing is marked "mine" and every write stays switched off.
  const email = user.email || (session.preview ? '' : null)
  if (!clientId || email === null || !validTicketRef(ref)) notFound()
  const loaded = await fetchTicket(ref, clientId, email)
  if (loaded.kind === 'missing') notFound()

  return (
    <main className="min-h-screen bg-[#F8F9FA]">
      <div className="max-w-3xl mx-auto px-6 py-12">
        <Link href="/clients/tickets" className="inline-flex items-center gap-1 text-sm text-[#5a7d8f] hover:text-[#023047] mb-8">
          <ArrowLeft size={14} /> Back to your tickets
        </Link>
        {loaded.kind === 'failed' ? (
          <div role="status" className="p-5 rounded-xl border border-[#d4e8f0] bg-white text-[#023047]">
            <p className="font-semibold mb-1">We could not load this ticket just now.</p>
            <p className="text-sm text-[#5a7d8f]">Nothing is lost. Please refresh in a minute, or email support@decodedops.co.uk.</p>
          </div>
        ) : (
          <TicketBody t={loaded.ticket} readOnly={!!session.preview} />
        )}
      </div>
    </main>
  )
}

function TicketBody({ t, readOnly }: { t: PortalTicketDetail; readOnly: boolean }) {
  const closed = !t.open
  const raised = [t.raisedBy ? `Raised by ${t.raisedBy}` : '', t.raisedOn ?? ''].filter(Boolean).join(' · ')
  return (
    <>
      <div className="mb-8">
        <div className="text-xs font-semibold text-[#219EBC]">{t.ref}</div>
        <h1 className="text-2xl font-bold text-[#023047] mb-2">{t.title}</h1>
        <p className="text-sm text-[#5a7d8f]">
          <span className="font-semibold text-[#023047]">{t.stage}</span>
          {raised && <> · {raised}</>}
        </p>
      </div>
      {closed && (
        <p className="mb-6 p-3 rounded-lg border border-[#d4e8f0] bg-white text-sm text-[#5a7d8f]">
          This ticket is closed{t.closedAt ? ` (${day(t.closedAt)})` : ''}.
        </p>
      )}
      {t.messages.length ? (
        <ol className="space-y-3 mb-10" aria-label="Conversation">
          {t.messages.map((m) => <Message key={m.id} m={m} ref_={t.ref} />)}
        </ol>
      ) : (
        <p className="text-[#5a7d8f] mb-10">No messages yet.</p>
      )}
      {!readOnly && <TicketActions
        ref_={t.ref}
        canReply={t.canReply}
        canClose={t.canClose}
        canReopen={t.canReopen}
        reopenUntil={t.reopenUntil ? day(t.reopenUntil) : null}
      />}
    </>
  )
}
