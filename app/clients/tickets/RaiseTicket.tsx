'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, X } from 'lucide-react'
import { DEFAULT_URGENCY, MAX_SCREENSHOTS, SCREENSHOT_TYPES, checkScreenshots, type Urgency } from '@/lib/portal-tickets'

const URGENCY_CHOICES: { value: Urgency; label: string }[] = [
  { value: 'can-wait', label: 'It can wait' },
  { value: 'this-week', label: 'This week' },
  { value: 'stopping-us', label: 'Stopping us' },
]

/**
 * Raise a ticket (canvas 4A/4B): a panel on desktop, a bottom sheet on a phone.
 * Posts to /api/clients/tickets, which takes the client from the session.
 */
export default function RaiseTicket() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [details, setDetails] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<{ ref: string; attachmentFailed: boolean } | null>(null)
  const [urgency, setUrgency] = useState<Urgency>(DEFAULT_URGENCY)
  const [files, setFiles] = useState<File[]>([])
  const fileInput = useRef<HTMLInputElement>(null)

  // Picked images add to the list (card #440), so a phone user can pick one at a time.
  const pickFiles = (picked: File[]) => {
    setError(null)
    if (fileInput.current) fileInput.current.value = ''
    if (!picked.length) return
    const next = [...files, ...picked]
    const problem = checkScreenshots(next)
    if (problem) {
      setError(problem)
      return
    }
    setFiles(next)
  }
  const removeFile = (i: number) => {
    setFiles((fs) => fs.filter((_, j) => j !== i))
    if (fileInput.current) fileInput.current.value = ''
  }
  const clearFiles = () => {
    setFiles([])
    if (fileInput.current) fileInput.current.value = ''
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      let init: RequestInit
      if (files.length) {
        const body = new FormData()
        body.append('title', title)
        body.append('details', details)
        body.append('urgency', urgency)
        for (const f of files) body.append('file', f, f.name)
        init = { method: 'POST', body }
      } else {
        init = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, details, urgency }) }
      }
      const res = await fetch('/api/clients/tickets', init)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'The ticket could not be raised. Please try again.')
        return
      }
      setDone({ ref: data.ref, attachmentFailed: data.attachment === 'failed' })
      setTitle('')
      setDetails('')
      setUrgency(DEFAULT_URGENCY)
      clearFiles()
      router.refresh()
    } catch {
      setError('We could not send that. Please check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => { setOpen(true); setDone(null) }}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FFB703] text-[#023047] font-semibold text-sm hover:bg-[#ffc533] transition-colors"
      >
        <Plus size={16} /> Raise a ticket
      </button>

      {open && (
        <div className="fixed inset-0 z-[70] flex items-end md:items-center justify-center bg-[#023047]/40" role="dialog" aria-modal="true" aria-label="Raise a ticket">
          <div className="w-full md:max-w-lg bg-white rounded-t-2xl md:rounded-2xl p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#023047]">Raise a ticket</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="p-1 text-[#5a7d8f] hover:text-[#023047]">
                <X size={18} />
              </button>
            </div>
            {done ? (
              <div>
                <p className="text-[#023047] mb-2">Thanks. Your reference is <b>{done.ref}</b>. It is in your list now.</p>
                {done.attachmentFailed && (
                  <p className="text-sm text-[#5a7d8f] mb-4">The screenshots did not all upload; reply to us with them if they matter.</p>
                )}
                <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg border border-[#d4e8f0] text-sm font-medium text-[#023047]">
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <label className="block">
                  <span className="text-sm font-medium text-[#023047]">What is it about?</span>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={140}
                    required
                    className="mt-1 w-full rounded-lg border border-[#d4e8f0] px-3 py-2 text-sm text-[#023047] focus:outline-none focus:border-[#219EBC]"
                    placeholder="For example: the pick list prints the wrong bin"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-[#023047]">What&apos;s happening?</span>
                  <textarea
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    rows={5}
                    required
                    className="mt-1 w-full rounded-lg border border-[#d4e8f0] px-3 py-2 text-sm text-[#023047] focus:outline-none focus:border-[#219EBC]"
                    placeholder="What you did, what you expected and what you saw"
                  />
                </label>
                <fieldset>
                  <legend className="text-sm font-medium text-[#023047]">How urgent?</legend>
                  <div className="mt-1 grid grid-cols-3 gap-2">
                    {URGENCY_CHOICES.map((c) => (
                      <label
                        key={c.value}
                        className={`cursor-pointer text-center rounded-lg border px-2 py-2 text-sm font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#219EBC] ${urgency === c.value ? 'border-[#219EBC] bg-[#e8f4f8] text-[#023047]' : 'border-[#d4e8f0] text-[#5a7d8f]'}`}
                      >
                        <input
                          type="radio"
                          name="urgency"
                          value={c.value}
                          checked={urgency === c.value}
                          onChange={() => setUrgency(c.value)}
                          className="sr-only"
                        />
                        {c.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label className="text-sm font-medium text-[#023047]" htmlFor="ticket-screenshot">Add screenshots</label>
                  <div className="mt-1 text-sm text-[#5a7d8f]">
                    <input
                      id="ticket-screenshot"
                      ref={fileInput}
                      type="file"
                      multiple
                      accept={SCREENSHOT_TYPES.join(',')}
                      onChange={(e) => pickFiles(Array.from(e.target.files ?? []))}
                      className={files.length >= MAX_SCREENSHOTS ? 'sr-only' : 'block w-full text-sm'}
                    />
                    {files.length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {files.map((f, i) => (
                          <li key={`${f.name}-${i}`}>
                            <span className="text-[#023047]">{f.name}</span>{' '}
                            <button type="button" onClick={() => removeFile(i)} className="underline text-[#219EBC]" aria-label={`Remove ${f.name}`}>Remove</button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="text-xs mt-1">Optional. Up to {MAX_SCREENSHOTS} images, 5 MB each.</p>
                  </div>
                </div>
                {error && <p className="text-sm text-[#c0392b]">{error}</p>}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full md:w-auto px-5 py-2.5 rounded-lg bg-[#FFB703] text-[#023047] font-semibold text-sm disabled:opacity-60"
                >
                  {busy ? 'Sending…' : 'Send to Decoded Ops'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
