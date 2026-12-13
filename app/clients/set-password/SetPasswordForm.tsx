'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'

const inputClass =
  'w-full px-4 py-3 bg-white border border-[#d4e8f0] rounded-lg text-[#023047] text-sm placeholder-[#5a7d8f] focus:outline-none focus:ring-2 focus:ring-[#219EBC] focus:border-transparent transition'
const labelClass = 'block text-xs font-medium text-[#023047] mb-1.5 uppercase tracking-wider'

export default function SetPasswordForm({ token }: { token: string }) {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (password.length < 12) {
      setError('The password must be at least 12 characters.')
      return
    }
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/clients/set-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.')
        setLoading(false)
        return
      }
      router.push('/clients/login?passwordSet=1')
    } catch {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="password" className={labelClass}>New password</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          required minLength={12} maxLength={200} autoComplete="new-password" className={inputClass} />
      </div>
      <div>
        <label htmlFor="confirm" className={labelClass}>Confirm password</label>
        <input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
          required minLength={12} maxLength={200} autoComplete="new-password" className={inputClass} />
      </div>
      {error && (
        <div className="text-sm rounded-lg px-4 py-2.5 text-[#FB8500] bg-[rgba(251,133,0,0.08)] border border-[rgba(251,133,0,0.25)]">
          {error}
        </div>
      )}
      <button type="submit" disabled={loading}
        className="w-full px-5 py-3 bg-[#FFB703] text-[#023047] rounded-lg hover:bg-[#FB8500] hover:text-white transition-colors text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed">
        {loading ? 'Saving...' : 'Set password'}
      </button>
    </form>
  )
}
