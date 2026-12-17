'use client'

import { useState, FormEvent } from 'react'
import Link from 'next/link'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/clients/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.')
      } else {
        setMessage(data.message)
      }
    } catch {
      setError('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  return (
    <main className="min-h-screen bg-[#F8F9FA] flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <Link href="/" className="text-2xl font-bold tracking-tight inline-block mb-6">
            <span className="text-[#023047]">Decoded</span><span className="text-[#FFB703]">Ops</span>
          </Link>
          <h1 className="text-2xl font-bold text-[#023047] mb-2">Reset your password</h1>
          <p className="text-sm text-[#5a7d8f]">Enter your email and we will send you a link.</p>
        </div>

        {message ? (
          <div className="text-sm rounded-lg px-4 py-2.5 text-[#023047] bg-[#e8f4f8] border border-[#d4e8f0]">
            {message}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-[#023047] mb-1.5 uppercase tracking-wider">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.co.uk"
                required
                autoComplete="email"
                className="w-full px-4 py-3 bg-white border border-[#d4e8f0] rounded-lg text-[#023047] text-sm placeholder-[#5a7d8f] focus:outline-none focus:ring-2 focus:ring-[#219EBC] focus:border-transparent transition"
              />
            </div>

            {error && (
              <div className="text-sm rounded-lg px-4 py-2.5 text-[#FB8500] bg-[rgba(251,133,0,0.08)] border border-[rgba(251,133,0,0.25)]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-5 py-3 bg-[#FFB703] text-[#023047] rounded-lg hover:bg-[#FB8500] hover:text-white transition-colors text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending...' : 'Send reset link'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm">
          <Link href="/clients/login" className="text-[#219EBC] hover:underline">Back to sign in</Link>
        </p>
      </div>
    </main>
  )
}
