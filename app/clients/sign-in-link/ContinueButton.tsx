'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function ContinueButton({ token }: { token: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  async function go() {
    setLoading(true)
    setFailed(false)
    try {
      const res = await fetch('/api/clients/magic-link/consume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
      const data = await res.json()
      if (!res.ok) {
        setFailed(true)
        setLoading(false)
        return
      }
      router.push(data.redirectTo || '/clients/dashboard')
      router.refresh()
    } catch {
      setFailed(true)
      setLoading(false)
    }
  }

  if (failed) {
    return (
      <div className="space-y-4">
        <div className="text-sm rounded-lg px-4 py-2.5 text-[#FB8500] bg-[rgba(251,133,0,0.08)] border border-[rgba(251,133,0,0.25)]">
          This link has expired or has already been used.
        </div>
        <Link
          href="/clients/login"
          className="block w-full text-center px-5 py-3 bg-[#FFB703] text-[#023047] rounded-lg hover:bg-[#FB8500] hover:text-white transition-colors text-sm font-bold"
        >
          Email me a new link
        </Link>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={go}
      disabled={loading}
      className="w-full px-5 py-3 bg-[#FFB703] text-[#023047] rounded-lg hover:bg-[#FB8500] hover:text-white transition-colors text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? 'Signing in...' : 'Continue'}
    </button>
  )
}
