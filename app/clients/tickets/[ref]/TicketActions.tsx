'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { MAX_SCREENSHOTS, SCREENSHOT_TYPES, checkScreenshots } from '@/lib/portal-tickets'

interface Props {
  ref_: string
  canReply: boolean
  canClose: boolean
  canReopen: boolean
  reopenUntil: string | null
}

const newRequestId = () => (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `r-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`)

/** Reply, close and reopen for one ticket. Each posts to /api/clients/tickets/<ref>/..., which takes the client from the session. */
export default function TicketActions({ ref_, canReply, canClose, canReopen, reopenUntil }: Props) {
  const router = useRouter()
  const base = `/api/clients/tickets/${ref_}`
  const [message, setMessage] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState<'reply' | 'close' | 'reopen' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [requestId, setRequestId] = useState(newRequestId)
  const fileInput = useRef<HTMLInputElement>(null)

  const send = async (action: 'reply' | 'close' | 'reopen', init: RequestInit, after?: () => void) => {
    setBusy(action)
    setError(null)
    try {
      const res = await fetch(`${base}/${action}`, { method: 'POST', ...init })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'That did not go through. Please try again.')
        return
      }
      after?.()
      router.refresh()
    } catch {
      setError('We could not send that. Please check your connection and try again.')
    } finally {
      setBusy(null)
    }
  }

  const pickFiles = (picked: File[]) => {
    setError(null)
    if (fileInput.current) fileInput.current.value = ''
    if (!picked.length) return
    const next = [...files, ...picked]
    const problem = checkScreenshots(next)
    if (problem) return setError(problem)
    setFiles(next)
  }

  const reply = (e: React.FormEvent) => {
    e.preventDefault()
    const body = new FormData()
    body.append('message', message)
    body.append('request_id', requestId)
    for (const f of files) body.append('file', f, f.name)
    void send('reply', { body }, () => {
      setMessage('')
      setFiles([])
      setRequestId(newRequestId())
    })
  }

  const buttonClass = 'px-5 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-60'
  return (
    <div className="space-y-8">
      {canReply && (
        <form onSubmit={reply} className="space-y-3">
          <label className="block">
            <span className="text-sm font-medium text-[#023047]">Reply</span>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              required
              className="mt-1 w-full rounded-lg border border-[#d4e8f0] bg-white px-3 py-2 text-sm text-[#023047] focus:outline-none focus:border-[#219EBC]"
            />
          </label>
          <div className="text-sm text-[#5a7d8f]">
            <label htmlFor="reply-images" className="font-medium text-[#023047]">Add images</label>
            <input
              id="reply-images"
              ref={fileInput}
              type="file"
              multiple
              accept={SCREENSHOT_TYPES.join(',')}
              onChange={(e) => pickFiles(Array.from(e.target.files ?? []))}
              className={files.length >= MAX_SCREENSHOTS ? 'sr-only' : 'block w-full text-sm mt-1'}
            />
            {files.length > 0 && (
              <ul className="mt-2 space-y-1">
                {files.map((f, i) => (
                  <li key={`${f.name}-${i}`}>
                    <span className="text-[#023047]">{f.name}</span>{' '}
                    <button type="button" onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))} className="underline text-[#219EBC]" aria-label={`Remove ${f.name}`}>Remove</button>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs mt-1">Optional. Up to {MAX_SCREENSHOTS} images, 5 MB each.</p>
          </div>
          <button type="submit" disabled={busy !== null} className={`${buttonClass} bg-[#FFB703] text-[#023047]`}>
            {busy === 'reply' ? 'Sending…' : 'Send reply'}
          </button>
        </form>
      )}

      {canClose && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void send('close', { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason }) }, () => setReason(''))
          }}
          className="space-y-3 pt-6 border-t border-[#d4e8f0]"
        >
          <label className="block">
            <span className="text-sm font-medium text-[#023047]">Close this ticket</span>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
              placeholder="Why? (optional)"
              className="mt-1 w-full rounded-lg border border-[#d4e8f0] bg-white px-3 py-2 text-sm text-[#023047] focus:outline-none focus:border-[#219EBC]"
            />
          </label>
          <button type="submit" disabled={busy !== null} className={`${buttonClass} border border-[#d4e8f0] bg-white text-[#023047]`}>
            {busy === 'close' ? 'Closing…' : 'Close this ticket'}
          </button>
        </form>
      )}

      {canReopen && (
        <div className="space-y-3 pt-6 border-t border-[#d4e8f0]">
          <p className="text-sm text-[#5a7d8f]">Not sorted after all?{reopenUntil ? ` You can reopen this ticket until ${reopenUntil}.` : ''}</p>
          <button type="button" disabled={busy !== null} onClick={() => void send('reopen', {})} className={`${buttonClass} border border-[#d4e8f0] bg-white text-[#023047]`}>
            {busy === 'reopen' ? 'Reopening…' : 'Reopen'}
          </button>
        </div>
      )}

      {error && <p role="alert" className="text-sm text-[#c0392b]">{error}</p>}
    </div>
  )
}
